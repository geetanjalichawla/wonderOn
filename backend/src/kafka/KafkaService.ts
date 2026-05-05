import { Kafka, Producer } from "kafkajs";
import { IKafkaEventService, IUserPublic } from "../types";

enum KafkaTopic {
  USER_REGISTERED = "user.registered",
  USER_LOGGED_IN = "user.logged_in",
}

export class KafkaEventService implements IKafkaEventService {
  private static instance: KafkaEventService;
  private producer: Producer;
  private isConnected = false;

  private constructor() {
    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || "wanderon-auth",
      brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(","),
      retry: { initialRetryTime: 300, retries: 5 },
    });
    this.producer = kafka.producer({ allowAutoTopicCreation: true });
  }

  static getInstance(): KafkaEventService {
    if (!KafkaEventService.instance) KafkaEventService.instance = new KafkaEventService();
    return KafkaEventService.instance;
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;
    try {
      await this.producer.connect();
      this.isConnected = true;
      console.log("[Kafka] Producer connected");
    } catch (err) {
      console.warn("[Kafka] Connection failed — events will be skipped:", err);
    }
  }

  private async publish<T>(topic: KafkaTopic, payload: T): Promise<void> {
    if (!this.isConnected) { console.warn(`[Kafka] Skipping ${topic}`); return; }
    try {
      await this.producer.send({ topic, messages: [{ key: String(Date.now()), value: JSON.stringify(payload) }] });
      console.log(`[Kafka] Published → ${topic}`);
    } catch (err) {
      console.error(`[Kafka] Publish failed → ${topic}:`, err);
    }
  }

  async publishUserRegistered(user: IUserPublic): Promise<void> {
    await this.publish(KafkaTopic.USER_REGISTERED, { eventType: "USER_REGISTERED", timestamp: new Date().toISOString(), data: user });
  }

  async publishUserLoggedIn(userId: string, email: string): Promise<void> {
    await this.publish(KafkaTopic.USER_LOGGED_IN, { eventType: "USER_LOGGED_IN", timestamp: new Date().toISOString(), data: { userId, email } });
  }
}

export const kafkaEventService = KafkaEventService.getInstance();
