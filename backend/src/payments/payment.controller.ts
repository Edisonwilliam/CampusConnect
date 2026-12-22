import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request as ExpressRequest } from 'express';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCheckoutDto } from './dto/create-checkout.dto';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-checkout-session')
  @UseGuards(JwtAuthGuard)
  async createCheckoutSession(
    @Body() dto: CreateCheckoutDto,
    @Request() req: any,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.paymentService.createCheckoutSession(
      dto,
      req.user.userId,
      idempotencyKey,
    );
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Request() req: RawBodyRequest<ExpressRequest>,
    @Headers('stripe-signature') signature: string,
  ) {
    return this.paymentService.handleWebhook(req.rawBody, signature);
  }

  @Get('checkout-session')
  @UseGuards(JwtAuthGuard)
  async getCheckoutSession(
    @Query('sessionId') sessionId: string,
    @Request() req: any,
  ): Promise<
    Awaited<ReturnType<PaymentService['getCheckoutSessionForUser']>>
  > {
    return this.paymentService.getCheckoutSessionForUser(
      sessionId,
      req.user.userId,
      req.user.role,
    );
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  async getOrders(@Request() req: any) {
    return this.paymentService.getUserOrders(req.user.userId);
  }

  @Get('orders/:id')
  @UseGuards(JwtAuthGuard)
  async getOrder(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.paymentService.getUserOrder(
      id,
      req.user.userId,
      req.user.role,
    );
  }

  @Post('orders/:id/cancel')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async cancelOrder(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.paymentService.cancelPendingOrder(id, req.user.userId);
  }
}
