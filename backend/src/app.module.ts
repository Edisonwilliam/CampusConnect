import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { AccommodationModule } from './accommodation/accommodation.module';
import { ServicesModule } from './services/service.module';
import { StudyGroupsModule } from './study-groups/study-groups.module';
import { PaymentModule } from './payments/payment.module';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('DATABASE_HOST', '127.0.0.1');
        const sslEnabled =
          configService.get<string>('DATABASE_SSL') === 'true' ||
          (host !== 'localhost' && host !== '127.0.0.1');

        return {
          type: 'postgres',
          host,
          port: Number(configService.get<string>('DATABASE_PORT', '5432')),
          username: configService.get<string>('DATABASE_USER'),
          password: configService.get<string>('DATABASE_PASSWORD'),
          database: configService.get<string>('DATABASE_NAME'),
          autoLoadEntities: true,
          synchronize: configService.get<string>('NODE_ENV') !== 'production',
          retryAttempts: 3,
          retryDelay: 2000,
          extra: {
            connectionTimeoutMillis: 10000,
          },
          ssl: sslEnabled ? { rejectUnauthorized: false } : false,
        };
      },
    }),

    MailModule,
    UsersModule,
    AuthModule,
    MarketplaceModule,
    AccommodationModule,
    ServicesModule,
    StudyGroupsModule,
    PaymentModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
