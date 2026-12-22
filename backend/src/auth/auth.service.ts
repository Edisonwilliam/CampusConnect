import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { SafeUser, User, sanitizeUser } from '../users/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { MailService } from '../mail/mail.service';
import { CaptchaService } from './captcha.service';

const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
    private readonly captchaService: CaptchaService,
  ) {}

  private hashToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  private generateToken(): { raw: string; hash: string } {
    const raw = crypto.randomBytes(32).toString('hex');
    return { raw, hash: this.hashToken(raw) };
  }

  private getAdminEmail(): string | undefined {
    return this.configService
      .get<string>('ADMIN_EMAIL')
      ?.toLowerCase()
      .trim();
  }

  async register(registerDto: RegisterDto, remoteIp?: string) {
    await this.captchaService.verify(registerDto.captchaToken, remoteIp);

    const email = registerDto.email.toLowerCase().trim();
    const existingUser = await this.userRepository.findOneBy({ email });

    // Prevent account enumeration: always return the same generic response.
    if (existingUser) {
      if (!existingUser.emailVerified) {
        const { raw, hash } = this.generateToken();
        existingUser.emailVerificationTokenHash = hash;
        existingUser.emailVerificationExpiresAt = new Date(
          Date.now() + VERIFY_TOKEN_TTL_MS,
        );
        await this.userRepository.save(existingUser);
        await this.mailService.sendVerificationEmail(email, raw);
      }

      return {
        message:
          'If this email is eligible, a verification link has been sent to your inbox.',
      };
    }

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      BCRYPT_ROUNDS,
    );
    const { raw, hash } = this.generateToken();

    const adminEmail = this.getAdminEmail();
    const role = email === adminEmail ? 'admin' : 'user';

    const user = this.userRepository.create({
      firstName: registerDto.firstName.trim(),
      lastName: registerDto.lastName.trim(),
      email,
      password: hashedPassword,
      school: registerDto.school.trim(),
      department: registerDto.department.trim(),
      level: registerDto.level.trim(),
      role,
      emailVerified: false,
      emailVerificationTokenHash: hash,
      emailVerificationExpiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
    });

    await this.userRepository.save(user);
    await this.mailService.sendVerificationEmail(email, raw);

    return {
      message:
        'If this email is eligible, a verification link has been sent to your inbox.',
    };
  }

  async verifyEmail(rawToken: string) {
    const hash = this.hashToken(rawToken.trim());
    const user = await this.userRepository.findOneBy({
      emailVerificationTokenHash: hash,
    });

    if (
      !user ||
      !user.emailVerificationExpiresAt ||
      user.emailVerificationExpiresAt.getTime() < Date.now()
    ) {
      throw new BadRequestException(
        'Verification link is invalid or has expired.',
      );
    }

    user.emailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpiresAt = null;
    await this.userRepository.save(user);

    return {
      message: 'Email verified successfully. You can now log in.',
    };
  }

  async resendVerification(rawEmail: string) {
    const email = rawEmail.toLowerCase().trim();
    const user = await this.userRepository.findOneBy({ email });

    if (user && !user.emailVerified) {
      const { raw, hash } = this.generateToken();
      user.emailVerificationTokenHash = hash;
      user.emailVerificationExpiresAt = new Date(
        Date.now() + VERIFY_TOKEN_TTL_MS,
      );
      await this.userRepository.save(user);
      await this.mailService.sendVerificationEmail(email, raw);
    }

    return {
      message:
        'If an unverified account exists for that email, a new verification link has been sent.',
    };
  }

  async login(
    loginDto: LoginDto,
  ): Promise<{ access_token: string; user: SafeUser }> {
    const email = loginDto.email.toLowerCase().trim();
    const user = await this.userRepository.findOneBy({ email });

    if (!user) {
      // Constant-time mitigation against timing-based enumeration
      await bcrypt.compare(
        loginDto.password,
        '$2b$12$invalidhashpaddingstringtoburncpu000000000000000000000',
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.lockoutUntil && user.lockoutUntil.getTime() > Date.now()) {
      throw new HttpException(
        'Too many failed login attempts. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!passwordMatches) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockoutUntil = new Date(Date.now() + LOCKOUT_MS);
        user.failedLoginAttempts = 0;
      }
      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.emailVerified) {
      throw new ForbiddenException(
        'Please verify your email address before logging in.',
      );
    }

    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;

    const adminEmail = this.getAdminEmail();
    if (email === adminEmail && user.role !== 'admin') {
      user.role = 'admin';
    }

    await this.userRepository.save(user);

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      user: sanitizeUser(user),
    };
  }

  async forgotPassword(rawEmail: string) {
    const email = rawEmail.toLowerCase().trim();
    const user = await this.userRepository.findOneBy({ email });

    if (user && user.emailVerified) {
      const { raw, hash } = this.generateToken();
      user.passwordResetTokenHash = hash;
      user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
      await this.userRepository.save(user);
      await this.mailService.sendPasswordResetEmail(email, raw);
    }

    return {
      message:
        'If an account with that email exists, a password reset link has been sent.',
    };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const hash = this.hashToken(rawToken.trim());
    const user = await this.userRepository.findOneBy({
      passwordResetTokenHash: hash,
    });

    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt.getTime() < Date.now()
    ) {
      throw new BadRequestException(
        'Password reset link is invalid or has expired.',
      );
    }

    user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;
    await this.userRepository.save(user);

    return {
      message: 'Password updated successfully. You can now log in.',
    };
  }

  async googleLogin(googleUser: {
    email: string;
    firstName: string;
    lastName: string;
  }) {
    if (!googleUser?.email) {
      throw new UnauthorizedException('Google account did not return an email');
    }

    const email = googleUser.email.toLowerCase().trim();
    const adminEmail = this.getAdminEmail();

    let user = await this.userRepository.findOneBy({ email });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = this.userRepository.create({
        email,
        firstName: googleUser.firstName || 'Student',
        lastName: googleUser.lastName || 'User',
        password: '',
        school: undefined,
        department: undefined,
        level: undefined,
        role: email === adminEmail ? 'admin' : 'user',
        emailVerified: true,
      });
      user = await this.userRepository.save(user);
    } else {
      let dirty = false;
      if (!user.emailVerified) {
        user.emailVerified = true;
        dirty = true;
      }
      if (email === adminEmail && user.role !== 'admin') {
        user.role = 'admin';
        dirty = true;
      }
      if (dirty) {
        user = await this.userRepository.save(user);
      }
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      user: sanitizeUser(user),
      isNewUser,
    };
  }

  async getMe(userId: number): Promise<SafeUser> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return sanitizeUser(user);
  }
}
