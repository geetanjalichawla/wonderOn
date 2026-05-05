"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.kafkaEventService = exports.KafkaEventService = void 0;
const kafkajs_1 = require("kafkajs");
var KafkaTopic;
(function (KafkaTopic) {
    KafkaTopic["USER_REGISTERED"] = "user.registered";
    KafkaTopic["USER_LOGGED_IN"] = "user.logged_in";
})(KafkaTopic || (KafkaTopic = {}));
class KafkaEventService {
    constructor() {
        this.isConnected = false;
        const kafka = new kafkajs_1.Kafka({
            clientId: process.env.KAFKA_CLIENT_ID || "wanderon-auth",
            brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(","),
            retry: { initialRetryTime: 300, retries: 5 },
        });
        this.producer = kafka.producer({ allowAutoTopicCreation: true });
    }
    static getInstance() {
        if (!KafkaEventService.instance)
            KafkaEventService.instance = new KafkaEventService();
        return KafkaEventService.instance;
    }
    async connect() {
        if (this.isConnected)
            return;
        try {
            await this.producer.connect();
            this.isConnected = true;
            console.log("[Kafka] Producer connected");
        }
        catch (err) {
            console.warn("[Kafka] Connection failed — events will be skipped:", err);
        }
    }
    async publish(topic, payload) {
        if (!this.isConnected) {
            console.warn(`[Kafka] Skipping ${topic}`);
            return;
        }
        try {
            await this.producer.send({ topic, messages: [{ key: String(Date.now()), value: JSON.stringify(payload) }] });
            console.log(`[Kafka] Published → ${topic}`);
        }
        catch (err) {
            console.error(`[Kafka] Publish failed → ${topic}:`, err);
        }
    }
    async publishUserRegistered(user) {
        await this.publish(KafkaTopic.USER_REGISTERED, { eventType: "USER_REGISTERED", timestamp: new Date().toISOString(), data: user });
    }
    async publishUserLoggedIn(userId, email) {
        await this.publish(KafkaTopic.USER_LOGGED_IN, { eventType: "USER_LOGGED_IN", timestamp: new Date().toISOString(), data: { userId, email } });
    }
}
exports.KafkaEventService = KafkaEventService;
exports.kafkaEventService = KafkaEventService.getInstance();
