import validator from "validator";
import { IRegisterDTO, ILoginDTO } from "../types";
import { ValidationError } from "../errors/AppError";

export class InputValidator {
  validateRegister(data: IRegisterDTO): void {
    const errors: Record<string, string> = {};
    if (!data.username?.trim()) errors.username = "Username is required";
    else if (data.username.length < 3) errors.username = "Username must be at least 3 characters";
    else if (data.username.length > 30) errors.username = "Username cannot exceed 30 characters";
    else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) errors.username = "Username can only contain letters, numbers, and underscores";

    if (!data.email?.trim()) errors.email = "Email is required";
    else if (!validator.isEmail(data.email)) errors.email = "Please provide a valid email address";

    if (!data.password) errors.password = "Password is required";
    else if (data.password.length < 8) errors.password = "Password must be at least 8 characters";
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(data.password)) errors.password = "Password must contain uppercase, lowercase and a number";

    if (Object.keys(errors).length > 0) throw new ValidationError("Validation failed", errors);
  }

  validateLogin(data: ILoginDTO): void {
    const errors: Record<string, string> = {};
    if (!data.email?.trim()) errors.email = "Email is required";
    else if (!validator.isEmail(data.email)) errors.email = "Please provide a valid email";
    if (!data.password) errors.password = "Password is required";
    if (Object.keys(errors).length > 0) throw new ValidationError("Validation failed", errors);
  }

  sanitizeString(input: string): string {
    return validator.escape(validator.trim(input));
  }
}
