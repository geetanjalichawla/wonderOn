# Low Level Design — WanderOn Secure Auth System (Monorepo)

---

## 1. Repository Structure

```
wanderon/
├── backend/                  ← Pure Express + TypeScript (port 5000)
│   ├── src/
│   │   ├── types/            ← All interfaces & DTOs
│   │   ├── errors/           ← Custom error hierarchy
│   │   ├── db/               ← MongoDB connection singleton
│   │   ├── models/           ← Mongoose schemas
│   │   ├── validators/       ← Input validation rules
│   │   ├── repositories/     ← DB query layer
│   │   ├── services/         ← Business logic layer
│   │   ├── kafka/            ← Async event publishing
│   │   ├── config/           ← DI container + cookie config
│   │   ├── middleware/       ← Auth guard + global error handler
│   │   ├── controllers/      ← HTTP ↔ service translation
│   │   ├── routes/           ← Express route definitions
│   │   ├── app.ts            ← Express app setup
│   │   └── server.ts         ← Bootstrap entry point
│   ├── tsconfig.json
│   ├── package.json
│   └── .env.example
│
├── frontend/                 ← Next.js 14 App Router (port 3000)
│   ├── app/
│   │   ├── api/auth/         ← Thin proxy routes ONLY (no business logic)
│   │   │   ├── register/route.ts
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── profile/route.ts
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── lib/
│   │   └── proxy.ts          ← Single server-side proxy utility
│   ├── middleware.ts          ← Next.js Edge route guard
│   ├── tsconfig.json
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml        ← MongoDB + Zookeeper + Kafka
└── package.json              ← Root convenience scripts

```

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser (:3000)                                                │
│                                                                 │
│  fetch("/api/auth/login")   ← only ever talks to Next.js       │
└────────────────────┬────────────────────────────────────────────┘
                     │ HTTP
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  Next.js Frontend (:3000)                                       │
│                                                                 │
│  app/api/auth/login/route.ts                                    │
│    └─ proxyToBackend(req, "/api/auth/login", "POST")            │
│         │                                                       │
│         │  BACKEND_URL=http://localhost:5000                    │
│         │  (server-side env var — NEVER sent to browser)        │
└─────────┼───────────────────────────────────────────────────────┘
          │ HTTP (server-to-server)
          ▼
┌─────────────────────────────────────────────────────────────────┐
│  Express Backend (:5000)                                        │
│                                                                 │
│  Route → Controller → Service → Repository → MongoDB           │
│                     ↓                                           │
│               KafkaEventService (async, non-blocking)           │
│                     ↓                                           │
│               Kafka Broker (:9092)                              │
└─────────────────────────────────────────────────────────────────┘
```

**Why this separation matters:**
- The backend URL is never exposed to the browser — a user cannot directly call the Express API
- All business logic, DB access, and secret env vars live only in the backend
- The Next.js `/api` routes are pure pass-through with no business logic
- Cookie forwarding: `proxy.ts` pipes `Set-Cookie` headers from Express back to the browser so the `httpOnly` JWT cookie flows through transparently

---

## 3. Backend Layer Breakdown

### Layer Responsibilities (SRP)

```
Request
  │
  ▼
routes/authRoutes.ts        ← maps HTTP verbs + paths to controller methods
  │
  ▼
controllers/AuthController  ← extracts req body, calls service, sends res
  │                           NO business logic here
  ▼
services/AuthService        ← all business logic lives here
  │  depends on interfaces (DIP), not concrete classes
  ├─► repositories/UserRepository   ← MongoDB queries only
  ├─► services/PasswordService      ← bcrypt only
  ├─► services/TokenService         ← JWT sign/verify only
  └─► kafka/KafkaService            ← event publishing only
        │
        ▼
  models/User.ts            ← Mongoose schema definition only
  db/MongoConnection.ts     ← connection lifecycle only
```

### File-by-File Responsibility

| File | Single Responsibility |
|------|-----------------------|
| `types/index.ts` | All TypeScript interfaces and DTOs — no logic |
| `errors/AppError.ts` | Error class hierarchy — shape of errors only |
| `db/MongoConnection.ts` | Singleton Mongoose connection lifecycle |
| `models/User.ts` | Mongoose schema for User collection |
| `validators/InputValidator.ts` | Validation and sanitisation rules |
| `repositories/UserRepository.ts` | MongoDB CRUD queries for User |
| `services/PasswordService.ts` | bcrypt hash and compare |
| `services/TokenService.ts` | JWT sign and verify |
| `services/AuthService.ts` | Auth business logic (register/login/profile) |
| `kafka/KafkaService.ts` | Kafka producer — publish events only |
| `config/container.ts` | DI composition root — wire concrete classes |
| `config/cookieConfig.ts` | Cookie name, options, set/clear helpers |
| `middleware/authMiddleware.ts` | Extract + verify JWT from cookie |
| `middleware/errorHandler.ts` | Map AppError subclasses to HTTP responses |
| `controllers/AuthController.ts` | HTTP request/response translation |
| `routes/authRoutes.ts` | Route definitions — map paths to controllers |
| `app.ts` | Express app: helmet, cors, body-parser, routes |
| `server.ts` | Bootstrap: connect DB, Kafka, start listening |

---

## 4. SOLID Principles — Applied

### S — Single Responsibility
Every class does one thing. `PasswordService` only hashes. `TokenService` only signs JWTs. `UserRepository` only queries MongoDB. `AuthController` only translates HTTP ↔ service calls.

### O — Open/Closed
`AuthService` is open for extension (add `loginWithGoogle()`) without modifying `register()` or `login()`.  
`errorHandler` middleware handles new error types by adding an `instanceof` branch — existing branches are untouched.  
`KafkaService` supports new event types by adding methods — `publish()` core is unchanged.

### L — Liskov Substitution
Any class implementing `IUserRepository` can replace `UserRepository` in the container:
```typescript
// Swap MongoDB for Postgres with zero change to AuthService
class PostgresUserRepository implements IUserRepository { ... }
ServiceContainer: new PostgresUserRepository() // ← only change needed
```

### I — Interface Segregation
Interfaces are narrow and focused. No service is forced to implement what it doesn't use:
```
IPasswordService      → hash(), compare()
ITokenService         → generate(), verify()
IKafkaEventService    → publishUserRegistered(), publishUserLoggedIn()
IAuthService          → register(), login(), getProfile()
IUserRepository       → findByEmail(), findById(), findByUsername(),
                         create(), existsByEmailOrUsername()
```

### D — Dependency Inversion
`AuthService` depends on abstractions, never on concrete classes:
```typescript
constructor(
  private readonly userRepository: IUserRepository,   // not UserRepository
  private readonly passwordService: IPasswordService, // not PasswordService
  private readonly tokenService: ITokenService,       // not TokenService
  private readonly kafkaService: IKafkaEventService   // not KafkaEventService
)
```
`config/container.ts` is the **only** place where concrete classes are instantiated.

---

## 5. Class Diagram

```
<<interface>>          <<interface>>        <<interface>>
IUserRepository        IPasswordService     ITokenService
+ findByEmail()        + hash()             + generate()
+ findById()           + compare()          + verify()
+ findByUsername()          ▲                    ▲
+ create()                  │                    │
+ existsByEmail...()   PasswordService      TokenService
       ▲               (bcrypt)             (jsonwebtoken)
       │
UserRepository
(mongoose)

<<interface>>
IKafkaEventService
+ publishUserRegistered()
+ publishUserLoggedIn()
       ▲
KafkaEventService
- producer: Producer
- isConnected: boolean
+ connect()
+ disconnect()
- publish()  [private, generic]

<<interface>>
IAuthService
+ register(dto): IAuthResult
+ login(dto): IAuthResult
+ getProfile(userId): IUserPublic
       ▲
       │
   AuthService
   - userRepository:  IUserRepository
   - passwordService: IPasswordService
   - tokenService:    ITokenService
   - kafkaService:    IKafkaEventService
   - validator:       InputValidator
   + register()
   + login()
   + getProfile()
   - toPublicUser()   [private]

ServiceContainer        AuthController
+ getAuthService()      + register()
  [composition root]    + login()
                        + logout()
                        + profile()
```

---

## 6. Request Lifecycle

### POST /api/auth/register

```
Browser
  POST /api/auth/register
       │
       ▼
Next.js proxy (frontend/app/api/auth/register/route.ts)
  proxyToBackend(req, "/api/auth/register", "POST")
       │  forwards body + cookies server-to-server
       ▼
Express route  POST /api/auth/register
       │
       ▼
AuthController.register()
       │  extracts { username, email, password } from req.body
       ▼
AuthService.register(dto)
  1. InputValidator.validateRegister()        → throws ValidationError on failure
  2. InputValidator.sanitizeString(username)  → strips <>"'` chars
  3. UserRepository.existsByEmailOrUsername() → throws ConflictError if taken
  4. PasswordService.hash(password)           → bcrypt, 12 rounds
  5. UserRepository.create(sanitizedDto)      → persists to MongoDB
  6. TokenService.generate(payload)           → signs JWT (7d expiry)
  7. kafkaService.publishUserRegistered()     → fire-and-forget, non-fatal
  returns { user: IUserPublic, token: string }
       │
       ▼
AuthController
  setAuthCookie(res, token)   → httpOnly; secure(prod); sameSite=lax; 7d
  res.status(201).json({ success: true, data: { user } })
       │
       ▼
proxy.ts pipes Set-Cookie header back to browser
       │
       ▼
Browser receives { user } — token is in httpOnly cookie, invisible to JS
```

### POST /api/auth/login

```
→ InputValidator.validateLogin()
→ UserRepository.findByEmail()       null  → AuthenticationError (generic msg)
→ PasswordService.compare()          false → AuthenticationError (same msg)
→ TokenService.generate()
→ kafkaService.publishUserLoggedIn() async
→ setAuthCookie() + res.json({ user })
```

### GET /api/auth/profile  (protected)

```
→ authMiddleware.ts
    req.cookies.auth_token  missing → 401
    TokenService.verify()   invalid → 401
    req.user = decoded payload
→ AuthController.profile()
→ AuthService.getProfile(req.user.userId)
→ UserRepository.findById()  null → 404
→ res.json({ user })
```

### POST /api/auth/logout

```
→ clearAuthCookie(res)   sets maxAge=0 on auth_token cookie
→ res.json({ success: true })
```

---

## 7. Frontend Proxy Layer

### How lib/proxy.ts works

```typescript
// Browser calls: POST /api/auth/login
// Next.js route calls:
proxyToBackend(req, "/api/auth/login", "POST")

// Inside proxy.ts (runs SERVER-SIDE only):
fetch(`${BACKEND_URL}/api/auth/login`, {  // BACKEND_URL never reaches browser
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    cookie: incomingCookie,  // forward JWT cookie browser→Express
  },
  body: JSON.stringify(body),
})
// Pipes Set-Cookie header from Express response back to browser response
// So the JWT cookie is set on localhost:3000 (browser origin)
```

### Why cookies need forwarding

The browser sends cookies to `localhost:3000`. The proxy forwards them as a header to `localhost:5000`. Express reads `req.cookies.auth_token`. On the response path, Express sets `Set-Cookie`, proxy pipes it back, browser stores it on `:3000`. The browser never knows `:5000` exists.

---

## 8. Kafka Event Design

### Why Kafka here?

Auth events are useful to multiple downstream consumers without any coupling to the auth service:

| Consumer | Listens to | Action |
|----------|-----------|--------|
| Email service | `user.registered` | Send welcome email |
| Analytics | `user.logged_in` | Track DAU/MAU |
| Audit log | both | Compliance trail |
| Session tracker | `user.logged_in` | Active session count |

### Design Decisions

| Decision | Reason |
|----------|--------|
| Singleton producer | Avoids reconnect overhead per request |
| Non-blocking `.catch()` | Auth flow never fails due to Kafka downtime |
| Non-fatal `connect()` | System degrades gracefully if broker is down |
| Auto topic creation | No manual Kafka admin steps needed in dev |

### Topics & Payloads

**`user.registered`**
```json
{
  "eventType": "USER_REGISTERED",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "username": "geet_travels",
    "email": "geet@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**`user.logged_in`**
```json
{
  "eventType": "USER_LOGGED_IN",
  "timestamp": "2024-01-15T11:00:00.000Z",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "email": "geet@example.com"
  }
}
```

---

## 9. Security Design

| Concern | Implementation |
|---------|---------------|
| Password storage | bcrypt, 12 salt rounds |
| Token storage | `httpOnly` cookie — inaccessible to `document.cookie` / XSS |
| Cookie flags | `httpOnly`, `secure` (prod only), `sameSite=lax` |
| CSRF mitigation | `sameSite=lax` blocks cross-site POST requests |
| User enumeration | Login returns identical error for "not found" and "wrong password" |
| XSS on input | `sanitizeString()` strips `<>"'\`` before DB write |
| Backend exposure | `BACKEND_URL` is a server-side env var, never in browser bundle |
| Security headers | `helmet()` sets X-Frame-Options, CSP, HSTS, etc. |
| CORS | Express only accepts requests from `FRONTEND_URL` with credentials |
| Route protection | Next.js Edge Middleware checks cookie before page render |

---

## 10. Error Handling

```
AppError (base — statusCode, isOperational)
├── ValidationError   → 400  { errors: { field: "message" } }
├── AuthenticationError → 401
├── ConflictError     → 409
├── NotFoundError     → 404
└── ForbiddenError    → 403

Unhandled errors → 500 with safe generic message, full stack logged server-side
```

`errorHandler.ts` middleware maps each subclass to its HTTP status. The controller layer never handles errors — it just calls `next(err)`.

---

## 11. Environment Variables

### backend/.env

| Variable | Purpose |
|----------|---------|
| `PORT` | Express port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | ≥32 char secret for signing tokens |
| `JWT_EXPIRES_IN` | Token TTL (default `7d`) |
| `KAFKA_BROKERS` | Comma-separated broker addresses |
| `KAFKA_CLIENT_ID` | Kafka producer identity |
| `NODE_ENV` | `development` / `production` |
| `FRONTEND_URL` | Allowed CORS origin for Express |

### frontend/.env.local

| Variable | Purpose |
|----------|---------|
| `BACKEND_URL` | Express backend URL — server-side only, never in browser bundle |

---

## 12. Running Locally

```bash
# 1. Start MongoDB + Kafka
docker-compose up -d

# 2. Backend
cd backend
cp .env.example .env
# Set JWT_SECRET to any 32+ character string
npm install
npm run dev          # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev          # http://localhost:3000
```

### Backend API Endpoints (internal — not browser-facing)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/register` | — | Create account |
| `POST` | `/api/auth/login` | — | Login |
| `POST` | `/api/auth/logout` | — | Clear cookie |
| `GET` | `/api/auth/profile` | ✓ cookie | Get profile |
| `GET` | `/health` | — | Health check |

### Frontend Routes (browser-facing)

| Path | Type | Description |
|------|------|-------------|
| `/login` | Page | Login form |
| `/register` | Page | Register form |
| `/dashboard` | Page (protected) | User dashboard |
| `/api/auth/*` | Proxy routes | Pass-through to Express |
