export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this);
  }
}
export class ValidationError extends AppError {
  public readonly fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message, 400);
    this.fields = fields;
  }
}
export class AuthenticationError extends AppError {
  constructor(message = "Authentication failed") { super(message, 401); }
}
export class ConflictError extends AppError {
  constructor(message = "Resource already exists") { super(message, 409); }
}
export class NotFoundError extends AppError {
  constructor(message = "Resource not found") { super(message, 404); }
}
export class ForbiddenError extends AppError {
  constructor(message = "Access forbidden") { super(message, 403); }
}
