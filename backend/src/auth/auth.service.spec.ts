import { jest } from '@jest/globals';
import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  function createAuthHarness(existingUser?: any) {
    const savedUsers: any[] = [];
    const userRepo = {
      findOneBy: jest.fn(async (where: any) => {
        if (existingUser && (where.email === existingUser.email || where.emailVerificationTokenHash || where.passwordResetTokenHash)) {
          return existingUser;
        }
        return null;
      }),
      create: jest.fn((u) => ({ id: 1, ...u })),
      save: jest.fn(async (u) => {
        savedUsers.push({ ...u });
        return u;
      }),
    };

    const jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
    };
    const configService = {
      get: jest.fn((key: string) =>
        key === 'ADMIN_EMAIL' ? 'admin@uniben.edu' : undefined,
      ),
    };
    const mailService = {
      sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };
    const captchaService = {
      verify: jest.fn().mockResolvedValue(undefined),
    };

    const service = new AuthService(
      userRepo as any,
      jwtService as any,
      configService as any,
      mailService as any,
      captchaService as any,
    );

    return { service, userRepo, mailService, captchaService, savedUsers };
  }

  it('prevents account enumeration by returning generic message on existing email', async () => {
    const { service, userRepo } = createAuthHarness({
      id: 2,
      email: 'ada@uniben.edu',
      emailVerified: true,
    });

    const res = await service.register({
      firstName: 'Ada',
      lastName: 'Okafor',
      email: 'ada@uniben.edu',
      password: 'Password123',
      school: 'UNIBEN',
      department: 'CSC',
      level: '300 Level',
      captchaToken: 'valid',
    });

    expect(res.message).toMatch(/verification link/i);
    expect(userRepo.create).not.toHaveBeenCalled();
  });

  it('hashes passwords with bcrypt and sends verification email on new registration', async () => {
    const { service, savedUsers, mailService } = createAuthHarness();

    await service.register({
      firstName: 'Ada',
      lastName: 'Okafor',
      email: 'new@uniben.edu',
      password: 'Password123',
      school: 'UNIBEN',
      department: 'CSC',
      level: '300 Level',
      captchaToken: 'valid',
    });

    expect(savedUsers[0].password).not.toBe('Password123');
    expect(savedUsers[0].password.startsWith('$2')).toBe(true);
    expect(savedUsers[0].emailVerified).toBe(false);
    expect(mailService.sendVerificationEmail).toHaveBeenCalledWith(
      'new@uniben.edu',
      expect.any(String),
    );
  });

  it('blocks login for unverified accounts after password check and sanitizes user on verified login', async () => {
    const hash = await bcrypt.hash('Password123', 10);
    const unverifiedUser = {
      id: 3,
      firstName: 'Ada',
      lastName: 'Okafor',
      email: 'ada@uniben.edu',
      password: hash,
      role: 'user',
      emailVerified: false,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    };

    const { service } = createAuthHarness(unverifiedUser);

    await expect(
      service.login({ email: 'ada@uniben.edu', password: 'Password123' }),
    ).rejects.toThrow(ForbiddenException);

    unverifiedUser.emailVerified = true;
    const res = await service.login({
      email: 'ada@uniben.edu',
      password: 'Password123',
    });
    expect((res.user as any).password).toBeUndefined();
    expect(res.access_token).toBe('signed.jwt.token');
  });

  it('locks out account after 5 failed attempts and rejects invalid reset tokens', async () => {
    const hash = await bcrypt.hash('Password123', 10);
    const user = {
      id: 3,
      email: 'ada@uniben.edu',
      password: hash,
      emailVerified: true,
      failedLoginAttempts: 4,
      lockoutUntil: null,
    };
    const { service } = createAuthHarness(user);

    await expect(
      service.login({ email: 'ada@uniben.edu', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(user.lockoutUntil).toBeInstanceOf(Date);

    await expect(
      service.resetPassword('bad-token', 'NewPassword123'),
    ).rejects.toThrow(BadRequestException);
  });
});
