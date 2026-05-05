import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { authMiddleware } from "../middleware/authMiddleware";
import { UserRepository } from "../repositories/UserRepository";
import { PasswordService } from "../services/PasswordService";
import { TokenService } from "../services/TokenService";
import { AuthService } from "../services/AuthService";
import { kafkaEventService } from "../kafka/KafkaService";

const authService = new AuthService(
  new UserRepository(),
  new PasswordService(),
  new TokenService(),
  kafkaEventService
);
const controller = new AuthController(authService);

const router = Router();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", controller.logout);
router.get("/profile", authMiddleware.handle, controller.profile);

export default router;
