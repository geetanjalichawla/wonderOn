import "dotenv/config";
import app from "./app";
import { mongoConnection } from "./db/MongoConnection";
import { kafkaEventService } from "./kafka/KafkaService";

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  await mongoConnection.connect();
  await kafkaEventService.connect(); 
  app.listen(PORT, () => {
    console.log(`[Server] Backend running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("[Server] Failed to start:", err);
  process.exit(1);
});
