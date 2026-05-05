"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceContainer = void 0;
const UserRepository_1 = require("../repositories/UserRepository");
const PasswordService_1 = require("../services/PasswordService");
const TokenService_1 = require("../services/TokenService");
const AuthService_1 = require("../services/AuthService");
const KafkaService_1 = require("../kafka/KafkaService");
class ServiceContainer {
    static getAuthService() {
        if (!this._authService) {
            this._authService = new AuthService_1.AuthService(new UserRepository_1.UserRepository(), new PasswordService_1.PasswordService(), new TokenService_1.TokenService(), KafkaService_1.kafkaEventService);
        }
        return this._authService;
    }
}
exports.ServiceContainer = ServiceContainer;
ServiceContainer._authService = null;
