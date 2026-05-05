"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = __importDefault(require("./app"));
const MongoConnection_1 = require("./db/MongoConnection");
const KafkaService_1 = require("./kafka/KafkaService");
const PORT = process.env.PORT || 4000;
async function bootstrap() {
    await MongoConnection_1.mongoConnection.connect();
    await KafkaService_1.kafkaEventService.connect();
    app_1.default.listen(PORT, () => {
        console.log(`[Server] Backend running on http://localhost:${PORT}`);
    });
}
bootstrap().catch((err) => {
    console.error("[Server] Failed to start:", err);
    process.exit(1);
});
