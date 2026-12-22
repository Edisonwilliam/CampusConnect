import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  category: string;

  @Column()
  description: string;

  @Column()
  phone: string;

  @Column()
  location: string;

  @Column()
  price: string;

  @Column({ nullable: true })
  image: string;

  @Column({ type: 'varchar', nullable: true })
  imagePublicId?: string | null;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.services, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  @CreateDateColumn()
  createdAt: Date;
}
