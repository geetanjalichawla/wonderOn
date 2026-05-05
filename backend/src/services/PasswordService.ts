import bcrypt from "bcryptjs";
import { IPasswordService } from "../types";
export class PasswordService implements IPasswordService {
  constructor(private readonly saltRounds = 12) {}
  async hash(password: string): Promise<string> { return bcrypt.hash(password, this.saltRounds); }
  async compare(plain: string, hashed: string): Promise<boolean> { return bcrypt.compare(plain, hashed); }
}
