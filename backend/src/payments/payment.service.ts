import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import Stripe from 'stripe';
import { Listing } from '../marketplace/listing.entity';
import { User } from '../users/user.entity';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ProcessedWebhookEvent } from './processed-webhook-event.entity';
import { CreateCheckoutDto } from './dto/create-checkout.dto';

@Injectable()
export class PaymentService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(Listing)
    private readonly listingRepository: Repository<Listing>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');

    if (!stripeKey) {
      throw new Error(
        'STRIPE_SECRET_KEY is not defined in environment variables',
      );
    }

    this.stripe = new Stripe(stripeKey);
  }

  async createCheckoutSession(
    dto: CreateCheckoutDto,
    userId: number,
    headerIdempotencyKey?: string,
  ): Promise<{ sessionId: string; url: string | null; orderId: number }> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const idempotencyKey =
      (headerIdempotencyKey || dto.idempotencyKey)?.trim() || null;

    if (idempotencyKey) {
      const existingOrder = await this.orderRepository.findOne({
        where: { userId, idempotencyKey },
      });
      if (existingOrder?.stripeSessionId) {
        if (existingOrder.status === 'paid') {
          throw new BadRequestException('This order has already been paid.');
        }
        if (existingOrder.status === 'pending') {
          const existingSession = await this.stripe.checkout.sessions.retrieve(
            existingOrder.stripeSessionId,
          );
          if (existingSession.status === 'open') {
            return {
              sessionId: existingSession.id,
              url: existingSession.url,
              orderId: existingOrder.id,
            };
          }
        }
      }
    }

    // Aggregate quantities by listingId and validate strictly against DB records
    const qtyByListing = new Map<number, number>();
    for (const item of dto.items) {
      const next = (qtyByListing.get(item.listingId) || 0) + item.quantity;
      if (next > 20) {
        throw new BadRequestException(
          'Maximum quantity per listing is 20 items.',
        );
      }
      qtyByListing.set(item.listingId, next);
    }

    const listingIds = Array.from(qtyByListing.keys());
    const listings = await this.listingRepository.findBy({
      id: In(listingIds),
    });

    if (listings.length !== listingIds.length) {
      throw new BadRequestException(
        'One or more items in your cart are no longer available.',
      );
    }

    const listingMap = new Map(listings.map((l) => [l.id, l]));
    let totalAmount = 0;

    const orderItems: OrderItem[] = [];
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const [listingId, quantity] of qtyByListing.entries()) {
      const listing = listingMap.get(listingId)!;
      const unitPrice = Number(listing.price);
      const unitAmountKobo = Math.round(unitPrice * 100);

      if (!Number.isFinite(unitAmountKobo) || unitAmountKobo <= 0) {
        throw new BadRequestException(
          `Listing "${listing.title}" has an invalid price.`,
        );
      }

      totalAmount += unitPrice * quantity;

      const orderItem = new OrderItem();
      orderItem.listingId = listing.id;
      orderItem.title = listing.title;
      orderItem.unitPrice = unitPrice;
      orderItem.quantity = quantity;
      orderItem.image = listing.image ?? null;
      orderItems.push(orderItem);

      const safeImages =
        listing.image && listing.image.startsWith('https://')
          ? [listing.image]
          : undefined;

      lineItems.push({
        price_data: {
          currency: 'ngn',
          product_data: {
            name: listing.title,
            description: `${listing.category} • ${listing.condition}`,
            ...(safeImages ? { images: safeImages } : {}),
          },
          unit_amount: unitAmountKobo,
        },
        quantity,
      });
    }

    const order = this.orderRepository.create({
      userId,
      status: 'pending',
      totalAmount: Number(totalAmount.toFixed(2)),
      currency: 'ngn',
      idempotencyKey,
      customerEmail: user.email,
      items: orderItems,
    });

    const savedOrder = await this.orderRepository.save(order);

    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');

    try {
      const session = await this.stripe.checkout.sessions.create(
        {
          payment_method_types: ['card'],
          line_items: lineItems,
          mode: 'payment',
          customer_email: user.email,
          client_reference_id: String(savedOrder.id),
          success_url: `${frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${frontendUrl}/cart?canceled=true&orderId=${savedOrder.id}`,
          metadata: {
            orderId: String(savedOrder.id),
            userId: String(userId),
          },
        },
        idempotencyKey
          ? { idempotencyKey: `cc_order_${userId}_${idempotencyKey}` }
          : undefined,
      );

      savedOrder.stripeSessionId = session.id;
      await this.orderRepository.save(savedOrder);

      return {
        sessionId: session.id,
        url: session.url,
        orderId: savedOrder.id,
      };
    } catch (err) {
      savedOrder.status = 'failed';
      await this.orderRepository.save(savedOrder);
      throw err;
    }
  }

  async handleWebhook(rawBody: Buffer | undefined, signature: string) {
    const webhookSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );
    if (!webhookSecret) {
      throw new BadRequestException(
        'Stripe webhook secret is not configured on the server',
      );
    }

    if (!rawBody || !signature) {
      throw new BadRequestException('Missing Stripe signature or payload');
    }

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch {
      throw new BadRequestException('Invalid Stripe webhook signature');
    }

    return this.dataSource.transaction(async (manager) => {
      const eventRepo = manager.getRepository(ProcessedWebhookEvent);
      const orderRepo = manager.getRepository(Order);

      const alreadyProcessed = await eventRepo.findOneBy({
        eventId: event.id,
      });
      if (alreadyProcessed) {
        return { received: true, duplicate: true };
      }

      await eventRepo.save({
        eventId: event.id,
        eventType: event.type,
      });

      switch (event.type) {
        case 'checkout.session.completed':
        case 'checkout.session.async_payment_succeeded': {
          const session = event.data.object as Stripe.Checkout.Session;
          const order = await this.findOrderForSession(orderRepo, session);
          if (order && session.payment_status === 'paid') {
            order.status = 'paid';
            order.paidAt = order.paidAt || new Date();
            order.stripePaymentIntentId =
              typeof session.payment_intent === 'string'
                ? session.payment_intent
                : (session.payment_intent?.id ?? order.stripePaymentIntentId);
            order.customerEmail =
              session.customer_details?.email ||
              session.customer_email ||
              order.customerEmail;
            await orderRepo.save(order);
          }
          break;
        }

        case 'checkout.session.async_payment_failed': {
          const session = event.data.object as Stripe.Checkout.Session;
          const order = await this.findOrderForSession(orderRepo, session);
          if (order && order.status === 'pending') {
            order.status = 'failed';
            await orderRepo.save(order);
          }
          break;
        }

        case 'checkout.session.expired': {
          const session = event.data.object as Stripe.Checkout.Session;
          const order = await this.findOrderForSession(orderRepo, session);
          if (order && order.status === 'pending') {
            order.status = 'cancelled';
            await orderRepo.save(order);
          }
          break;
        }

        case 'payment_intent.payment_failed': {
          const pi = event.data.object as Stripe.PaymentIntent;
          const order = await orderRepo.findOneBy({
            stripePaymentIntentId: pi.id,
          });
          if (order && order.status === 'pending') {
            order.status = 'failed';
            await orderRepo.save(order);
          }
          break;
        }

        case 'charge.refunded': {
          const charge = event.data.object as Stripe.Charge;
          const piId =
            typeof charge.payment_intent === 'string'
              ? charge.payment_intent
              : charge.payment_intent?.id;
          if (piId) {
            const order = await orderRepo.findOneBy({
              stripePaymentIntentId: piId,
            });
            if (order) {
              order.status = 'refunded';
              await orderRepo.save(order);
            }
          }
          break;
        }

        default:
          this.logger.debug(`Unhandled Stripe event type: ${event.type}`);
      }

      return { received: true, duplicate: false };
    });
  }

  private async findOrderForSession(
    orderRepo: Repository<Order>,
    session: Stripe.Checkout.Session,
  ): Promise<Order | null> {
    const bySession = await orderRepo.findOneBy({
      stripeSessionId: session.id,
    });
    if (bySession) return bySession;

    const metaOrderId = Number(
      session.metadata?.orderId || session.client_reference_id,
    );
    if (Number.isInteger(metaOrderId) && metaOrderId > 0) {
      return orderRepo.findOneBy({ id: metaOrderId });
    }
    return null;
  }

  async getCheckoutSessionForUser(
    sessionId: string,
    userId: number,
    role: string,
  ): Promise<{
    orderId: number;
    status: Order['status'];
    paymentStatus: string | null;
    customer_email: string | null;
    amount_total: number;
    currency: string;
    items: OrderItem[];
    paidAt: Date | null;
  }> {
    if (!sessionId || typeof sessionId !== 'string') {
      throw new BadRequestException('sessionId is required');
    }

    const order = await this.orderRepository.findOne({
      where: { stripeSessionId: sessionId },
      relations: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found for this session');
    }

    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to view this order',
      );
    }

    // Reconcile directly with Stripe API in case webhook delivery was delayed or failed
    const session = await this.stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid' && order.status !== 'paid') {
      order.status = 'paid';
      order.paidAt = order.paidAt || new Date();
      order.stripePaymentIntentId =
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : (session.payment_intent?.id ?? order.stripePaymentIntentId);
      await this.orderRepository.save(order);
    } else if (session.status === 'expired' && order.status === 'pending') {
      order.status = 'cancelled';
      await this.orderRepository.save(order);
    }

    return {
      orderId: order.id,
      status: order.status,
      paymentStatus: session.payment_status,
      customer_email: order.customerEmail,
      amount_total: Math.round(Number(order.totalAmount) * 100),
      currency: order.currency,
      items: order.items,
      paidAt: order.paidAt,
    };
  }

  async cancelPendingOrder(orderId: number, userId: number) {
    const order = await this.orderRepository.findOneBy({ id: orderId });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to cancel this order',
      );
    }
    if (order.status === 'paid') {
      throw new BadRequestException('Paid orders cannot be cancelled here.');
    }

    if (order.status === 'pending') {
      order.status = 'cancelled';
      await this.orderRepository.save(order);
      if (order.stripeSessionId) {
        try {
          await this.stripe.checkout.sessions.expire(order.stripeSessionId);
        } catch {
          // Session may already be expired/completed
        }
      }
    }

    return { orderId: order.id, status: order.status };
  }

  async getUserOrders(userId: number) {
    return this.orderRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getUserOrder(orderId: number, userId: number, role: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { items: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to view this order',
      );
    }
    return order;
  }
}
