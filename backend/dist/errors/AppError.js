"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForbiddenError = exports.NotFoundError = exports.ConflictError = exports.AuthenticationError = exports.ValidationError = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, statusCode, isOperational = true) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this);
    }
}
exports.AppError = AppError;
class ValidationError extends AppError {
    constructor(message, fields = {}) {
        super(message, 400);
        this.fields = fields;
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends AppError {
    constructor(message = "Authentication failed") { super(message, 401); }
}
exports.AuthenticationError = AuthenticationError;
class ConflictError extends AppError {
    constructor(message = "Resource already exists") { super(message, 409); }
}
exports.ConflictError = ConflictError;
class NotFoundError extends AppError {
    constructor(message = "Resource not found") { super(message, 404); }
}
exports.NotFoundError = NotFoundError;
class ForbiddenError extends AppError {
    constructor(message = "Access forbidden") { super(message, 403); }
}
exports.ForbiddenError = ForbiddenError;
