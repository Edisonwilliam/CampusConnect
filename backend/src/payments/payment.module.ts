import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ProcessedWebhookEvent } from './processed-webhook-event.entity';
import { Listing } from '../marketplace/listing.entity';
import { User } from '../users/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      ProcessedWebhookEvent,
      Listing,
      User,
    ]),
    AuthModule,
  ],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
