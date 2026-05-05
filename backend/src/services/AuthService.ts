import { IAuthService, IUserRepository, IPasswordService, ITokenService, IKafkaEventService, IRegisterDTO, ILoginDTO, IUserPublic, IAuthResult } from "../types";
import { AuthenticationError, ConflictError, NotFoundError } from "../errors/AppError";
import { InputValidator } from "../validators/InputValidator";

export class AuthService implements IAuthService {
  private readonly validator: InputValidator;

  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService,
    private readonly kafkaService: IKafkaEventService
  ) {
    this.validator = new InputValidator();
  }

  private toPublicUser(user: { _id: unknown; username: string; email: string; createdAt: Date }): IUserPublic {
    return { id: String(user._id), username: user.username, email: user.email, createdAt: user.createdAt };
  }

  async register(dto: IRegisterDTO): Promise<IAuthResult> {
    this.validator.validateRegister(dto);

    const sanitized: IRegisterDTO = {
      username: this.validator.sanitizeString(dto.username),
      email: dto.email.toLowerCase().trim(),
      password: dto.password,
    };

    const exists = await this.userRepository.existsByEmailOrUsername(sanitized.email, sanitized.username);
    if (exists) throw new ConflictError("An account with this email or username already exists");

    const hashed = await this.passwordService.hash(sanitized.password);
    const user = await this.userRepository.create({ ...sanitized, password: hashed });
    const publicUser = this.toPublicUser(user);
    const token = this.tokenService.generate({ userId: publicUser.id, email: publicUser.email, username: publicUser.username });

    this.kafkaService.publishUserRegistered(publicUser).catch(console.error);
    return { user: publicUser, token };
  }

  async login(dto: ILoginDTO): Promise<IAuthResult> {
    this.validator.validateLogin(dto);

    const user = await this.userRepository.findByEmail(dto.email.toLowerCase().trim());
    if (!user) throw new AuthenticationError("Invalid email or password");

    const isMatch = await this.passwordService.compare(dto.password, user.password);
    if (!isMatch) throw new AuthenticationError("Invalid email or password");

    const publicUser = this.toPublicUser(user);
    const token = this.tokenService.generate({ userId: publicUser.id, email: publicUser.email, username: publicUser.username });

    this.kafkaService.publishUserLoggedIn(publicUser.id, publicUser.email).catch(console.error);
    return { user: publicUser, token };
  }

  async getProfile(userId: string): Promise<IUserPublic> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError("User not found");
    return this.toPublicUser(user);
  }
}
