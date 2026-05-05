"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class PasswordService {
    constructor(saltRounds = 12) {
        this.saltRounds = saltRounds;
    }
    async hash(password) { return bcryptjs_1.default.hash(password, this.saltRounds); }
    async compare(plain, hashed) { return bcryptjs_1.default.compare(plain, hashed); }
}
exports.PasswordService = PasswordService;
