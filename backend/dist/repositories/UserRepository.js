"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const User_1 = __importDefault(require("../models/User"));
class UserRepository {
    async findByEmail(email) {
        const doc = await User_1.default.findOne({ email: email.toLowerCase() }).lean();
        if (!doc)
            return null;
        return { ...doc, _id: String(doc._id) };
    }
    async findById(id) {
        const doc = await User_1.default.findById(id).lean();
        if (!doc)
            return null;
        return { ...doc, _id: String(doc._id) };
    }
    async findByUsername(username) {
        const doc = await User_1.default.findOne({ username }).lean();
        if (!doc)
            return null;
        return { ...doc, _id: String(doc._id) };
    }
    async create(data) {
        const user = await User_1.default.create({ username: data.username, email: data.email.toLowerCase(), password: data.password });
        const obj = user.toObject();
        return { ...obj, _id: String(obj._id) };
    }
    async existsByEmailOrUsername(email, username) {
        const existing = await User_1.default.findOne({ $or: [{ email: email.toLowerCase() }, { username }] }).lean();
        return !!existing;
    }
}
exports.UserRepository = UserRepository;
