import jwt from "jsonwebtoken";
import { ITokenService, IJWTPayload } from "../types";
import { AuthenticationError } from "../errors/AppError";
export class TokenService implements ITokenService {
  private readonly secret: string;
  private readonly expiresIn: string;
  constructor() {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET not defined");
    this.secret = secret;
    this.expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  }
  generate(payload: IJWTPayload): string {
    return jwt.sign({ userId: payload.userId, email: payload.email, username: payload.username }, this.secret, { expiresIn: this.expiresIn } as jwt.SignOptions);
  }
  verify(token: string): IJWTPayload {
    try {
      return jwt.verify(token, this.secret) as IJWTPayload;
    } catch (e) {
      if (e instanceof jwt.TokenExpiredError) throw new AuthenticationError("Token expired. Please log in again.");
      throw new AuthenticationError("Invalid token. Please log in again.");
    }
  }
}
