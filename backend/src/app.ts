import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true, 
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));



app.get("/health", (_req, res) => res.json({ status: "ok", service: "wanderon-auth-backend" }));

app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;
