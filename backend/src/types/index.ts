export interface IUser {
  _id: string;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface IUserPublic {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
}
export interface IRegisterDTO { username: string; email: string; password: string; }
export interface ILoginDTO { email: string; password: string; }
export interface IJWTPayload { userId: string; email: string; username: string; iat?: number; exp?: number; }
export interface IApiResponse<T = null> { success: boolean; message: string; data?: T; errors?: Record<string, string>; }
export interface IAuthResult { user: IUserPublic; token: string; }

export interface IUserRepository {
  findByEmail(email: string): Promise<IUser | null>;
  findById(id: string): Promise<IUser | null>;
  findByUsername(username: string): Promise<IUser | null>;
  create(data: IRegisterDTO): Promise<IUser>;
  existsByEmailOrUsername(email: string, username: string): Promise<boolean>;
}
export interface IPasswordService {
  hash(password: string): Promise<string>;
  compare(plain: string, hashed: string): Promise<boolean>;
}
export interface ITokenService {
  generate(payload: IJWTPayload): string;
  verify(token: string): IJWTPayload;
}
export interface IAuthService {
  register(dto: IRegisterDTO): Promise<IAuthResult>;
  login(dto: ILoginDTO): Promise<IAuthResult>;
  getProfile(userId: string): Promise<IUserPublic>;
}
export interface IKafkaEventService {
  connect(): Promise<void>;
  publishUserRegistered(user: IUserPublic): Promise<void>;
  publishUserLoggedIn(userId: string, email: string): Promise<void>;
}
