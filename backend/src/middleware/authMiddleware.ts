import { Request, Response, NextFunction } from "express";
import { TokenService } from "../services/TokenService";
import { IJWTPayload } from "../types";
import { AuthenticationError } from "../errors/AppError";

declare global {
  namespace Express {
    interface Request {
      user?: IJWTPayload;
    }
  }
}

export class AuthMiddleware {
  private tokenService: TokenService;
  constructor() { this.tokenService = new TokenService(); }

  handle = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const token = req.cookies?.auth_token;
      if (!token) throw new AuthenticationError("No authentication token. Please log in.");
      req.user = this.tokenService.verify(token);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export const authMiddleware = new AuthMiddleware();
