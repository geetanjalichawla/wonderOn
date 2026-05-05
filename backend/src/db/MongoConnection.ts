import mongoose from "mongoose";

class MongoConnection {
  private static instance: MongoConnection;
  private isConnected = false;
  private constructor() {}
  static getInstance(): MongoConnection {
    if (!MongoConnection.instance) MongoConnection.instance = new MongoConnection();
    return MongoConnection.instance;
  }
  async connect(): Promise<void> {
    if (this.isConnected) return;
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI not defined");
    await mongoose.connect(uri);
    this.isConnected = true;
    console.log("[MongoDB] Connected");
  }
}
export const mongoConnection = MongoConnection.getInstance();
