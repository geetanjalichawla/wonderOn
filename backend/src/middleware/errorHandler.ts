import { Request, Response, NextFunction } from "express";
import { AppError, ValidationError } from "../errors/AppError";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ success: false, message: err.message, errors: err.fields });
    return;
  }
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }
  console.error("[Unhandled Error]", err);
  res.status(500).json({ success: false, message: "An unexpected error occurred." });
}
