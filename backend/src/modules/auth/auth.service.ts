import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../users/user.repository.js";
import { LoginDto, LoginResponseDto, JwtPayload } from "./dtos/auth.dto.js";
import { UnauthorizedError } from "../../common/exceptions/app-error.js";
import { MSG } from "../../common/constants/messages.vi.js";

/**
 * Auth Service - Authentication logic
 */
export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly JWT_EXPIRES_IN: string;

  constructor(private readonly userRepository: UserRepository) {
    this.JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
    this.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
  }

  /**
   * Login user and generate JWT token
   */
  async login(dto: LoginDto): Promise<LoginResponseDto> {
    // Find user by email
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedError(MSG.ERROR.INVALID_CREDENTIALS);
    }

    // Check if user has password set
    if (!user.password) {
      throw new UnauthorizedError(MSG.ERROR.INVALID_CREDENTIALS);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError(MSG.ERROR.INVALID_CREDENTIALS);
    }

    // Generate JWT token with role and department for RBAC
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      department: user.department,
    };

    const accessToken = jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    // Return user data (exclude password) and token
    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    };
  }

  /**
   * Verify JWT token
   */
  verifyToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as JwtPayload;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError(MSG.ERROR.TOKEN_EXPIRED);
      }
      throw new UnauthorizedError(MSG.ERROR.INVALID_TOKEN);
    }
  }
}
