import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './user.entity';

describe('UsersService', () => {
  let service: UsersService;
  const userRepo = {
    findOneBy: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('never leaks password or verification hashes from findOne', async () => {
    userRepo.findOneBy.mockResolvedValue({
      id: 1,
      firstName: 'Ada',
      lastName: 'Okafor',
      email: 'ada@uniben.edu',
      password: '$2b$12$secret_hash',
      emailVerificationTokenHash: 'secret_verify_hash',
      passwordResetTokenHash: 'secret_reset_hash',
      role: 'user',
      emailVerified: true,
      createdAt: new Date(),
    });

    const user = await service.findOne(1);
    expect((user as any).password).toBeUndefined();
    expect((user as any).emailVerificationTokenHash).toBeUndefined();
    expect((user as any).passwordResetTokenHash).toBeUndefined();
  });
});
