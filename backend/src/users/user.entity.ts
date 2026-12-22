import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Service } from '../services/service.entity';
import { StudyGroup } from '../study-groups/study-group.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToMany(() => Service, (service) => service.user)
  services: Relation<Service[]>;

  @OneToMany(() => StudyGroup, (studyGroup) => studyGroup.user)
  studyGroups: Relation<StudyGroup[]>;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  school: string;

  @Column({ nullable: true })
  department: string;

  @Column({ nullable: true })
  level: string;

  @Column({ default: 'user' })
  role: 'user' | 'admin';

  @Column({ default: false })
  emailVerified: boolean;

  @Column({ type: 'varchar', nullable: true })
  emailVerificationTokenHash: string | null;

  @Column({ type: 'timestamp', nullable: true })
  emailVerificationExpiresAt: Date | null;

  @Column({ type: 'varchar', nullable: true })
  passwordResetTokenHash: string | null;

  @Column({ type: 'timestamp', nullable: true })
  passwordResetExpiresAt: Date | null;

  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockoutUntil: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}

export type SafeUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  school: string | null;
  department: string | null;
  level: string | null;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: Date;
};

export function sanitizeUser(user: User): SafeUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone ?? null,
    school: user.school ?? null,
    department: user.department ?? null,
    level: user.level ?? null,
    role: user.role,
    emailVerified: Boolean(user.emailVerified),
    createdAt: user.createdAt,
  };
}
