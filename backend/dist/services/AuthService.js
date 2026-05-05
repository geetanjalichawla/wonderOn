"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const AppError_1 = require("../errors/AppError");
const InputValidator_1 = require("../validators/InputValidator");
class AuthService {
    constructor(userRepository, passwordService, tokenService, kafkaService) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
        this.tokenService = tokenService;
        this.kafkaService = kafkaService;
        this.validator = new InputValidator_1.InputValidator();
    }
    toPublicUser(user) {
        return { id: String(user._id), username: user.username, email: user.email, createdAt: user.createdAt };
    }
    async register(dto) {
        this.validator.validateRegister(dto);
        const sanitized = {
            username: this.validator.sanitizeString(dto.username),
            email: dto.email.toLowerCase().trim(),
            password: dto.password,
        };
        const exists = await this.userRepository.existsByEmailOrUsername(sanitized.email, sanitized.username);
        if (exists)
            throw new AppError_1.ConflictError("An account with this email or username already exists");
        const hashed = await this.passwordService.hash(sanitized.password);
        const user = await this.userRepository.create({ ...sanitized, password: hashed });
        const publicUser = this.toPublicUser(user);
        const token = this.tokenService.generate({ userId: publicUser.id, email: publicUser.email, username: publicUser.username });
        this.kafkaService.publishUserRegistered(publicUser).catch(console.error);
        return { user: publicUser, token };
    }
    async login(dto) {
        this.validator.validateLogin(dto);
        const user = await this.userRepository.findByEmail(dto.email.toLowerCase().trim());
        if (!user)
            throw new AppError_1.AuthenticationError("Invalid email or password");
        const isMatch = await this.passwordService.compare(dto.password, user.password);
        if (!isMatch)
            throw new AppError_1.AuthenticationError("Invalid email or password");
        const publicUser = this.toPublicUser(user);
        const token = this.tokenService.generate({ userId: publicUser.id, email: publicUser.email, username: publicUser.username });
        this.kafkaService.publishUserLoggedIn(publicUser.id, publicUser.email).catch(console.error);
        return { user: publicUser, token };
    }
    async getProfile(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user)
            throw new AppError_1.NotFoundError("User not found");
        return this.toPublicUser(user);
    }
}
exports.AuthService = AuthService;
