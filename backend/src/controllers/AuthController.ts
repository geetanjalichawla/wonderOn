import { Request, Response, NextFunction } from "express";
import { IAuthService } from "../types";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
};

export class AuthController {
  constructor(private readonly authService: IAuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { username, email, password } = req.body;
      const result = await this.authService.register({ username, email, password });
      res.cookie("auth_token", result.token, COOKIE_OPTIONS);
      res.status(201).json({ success: true, message: "Account created successfully", data: { user: result.user } });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.authService.login({ email, password });
      res.cookie("auth_token", result.token, COOKIE_OPTIONS);
      res.status(200).json({ success: true, message: "Login successful", data: { user: result.user } });
    } catch (err) {
      next(err);
    }
  };

  logout = (_req: Request, res: Response): void => {
    res.clearCookie("auth_token", { path: "/" });
    res.status(200).json({ success: true, message: "Logged out successfully" });
  };

  profile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.authService.getProfile(req.user!.userId);
      res.status(200).json({ success: true, message: "Profile fetched", data: { user } });
    } catch (err) {
      next(err);
    }
  };
}
