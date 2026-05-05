"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const AppError_1 = require("../errors/AppError");
function errorHandler(err, _req, res, _next) {
    if (err instanceof AppError_1.ValidationError) {
        res.status(400).json({ success: false, message: err.message, errors: err.fields });
        return;
    }
    if (err instanceof AppError_1.AppError) {
        res.status(err.statusCode).json({ success: false, message: err.message });
        return;
    }
    console.error("[Unhandled Error]", err);
    res.status(500).json({ success: false, message: "An unexpected error occurred." });
}
