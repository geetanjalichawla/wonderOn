"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mongoConnection = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
class MongoConnection {
    constructor() {
        this.isConnected = false;
    }
    static getInstance() {
        if (!MongoConnection.instance)
            MongoConnection.instance = new MongoConnection();
        return MongoConnection.instance;
    }
    async connect() {
        if (this.isConnected)
            return;
        const uri = process.env.MONGODB_URI;
        if (!uri)
            throw new Error("MONGODB_URI not defined");
        await mongoose_1.default.connect(uri);
        this.isConnected = true;
        console.log("[MongoDB] Connected");
    }
}
exports.mongoConnection = MongoConnection.getInstance();
