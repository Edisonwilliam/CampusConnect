import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { SafeUser, User, sanitizeUser } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<SafeUser> {
    const email = createUserDto.email.toLowerCase().trim();
    const existingUser = await this.userRepository.findOneBy({ email });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = createUserDto.password
      ? await bcrypt.hash(createUserDto.password, 12)
      : '';

    const user = this.userRepository.create({
      firstName: createUserDto.firstName.trim(),
      lastName: createUserDto.lastName.trim(),
      email,
      password: hashedPassword,
      phone: createUserDto.phone?.trim(),
      school: createUserDto.school.trim(),
      department: createUserDto.department.trim(),
      level: createUserDto.level.trim(),
      role: 'user',
      emailVerified: true,
    });

    const saved = await this.userRepository.save(user);
    return sanitizeUser(saved);
  }

  async findAll(): Promise<SafeUser[]> {
    const users = await this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
    return users.map(sanitizeUser);
  }

  async findOne(id: number): Promise<SafeUser> {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return sanitizeUser(user);
  }

  async findByEmail(email: string) {
    return this.userRepository.findOneBy({
      email: email.toLowerCase().trim(),
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<SafeUser> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateUserDto.firstName !== undefined) {
      user.firstName = updateUserDto.firstName.trim();
    }
    if (updateUserDto.lastName !== undefined) {
      user.lastName = updateUserDto.lastName.trim();
    }
    if (updateUserDto.phone !== undefined) {
      user.phone = updateUserDto.phone.trim();
    }
    if (updateUserDto.school !== undefined) {
      user.school = updateUserDto.school.trim();
    }
    if (updateUserDto.department !== undefined) {
      user.department = updateUserDto.department.trim();
    }
    if (updateUserDto.level !== undefined) {
      user.level = updateUserDto.level.trim();
    }

    const saved = await this.userRepository.save(user);
    return sanitizeUser(saved);
  }

  async remove(id: number) {
    const result = await this.userRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User deleted successfully',
    };
  }
}
