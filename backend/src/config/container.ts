import { UserRepository } from "../repositories/UserRepository";
import { PasswordService } from "../services/PasswordService";
import { TokenService } from "../services/TokenService";
import { AuthService } from "../services/AuthService";
import { kafkaEventService } from "../kafka/KafkaService";

class ServiceContainer {
  private static _authService: AuthService | null = null;

  static getAuthService(): AuthService {
    if (!this._authService) {
      this._authService = new AuthService(
        new UserRepository(),
        new PasswordService(),
        new TokenService(),
        kafkaEventService
      );
    }
    return this._authService;
  }
}

export { ServiceContainer };
