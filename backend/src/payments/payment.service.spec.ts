import { jest } from '@jest/globals';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { PaymentService } from './payment.service';
import Stripe from 'stripe';

describe('PaymentService', () => {
  function createHarness(overrides?: {
    listings?: any[];
    existingOrder?: any;
    orderBySession?: any;
    webhookEventExists?: boolean;
  }) {
    const savedOrders: any[] = [];
    const savedEvents: any[] = [];

    const mockConfigService = {
      get: jest.fn((key: string, fallback?: string) => {
        if (key === 'STRIPE_SECRET_KEY') return 'sk_test_mock_key_12345';
        if (key === 'STRIPE_WEBHOOK_SECRET') return 'whsec_test_secret_12345';
        if (key === 'FRONTEND_URL') return 'http://localhost:3000';
        return fallback;
      }),
    };

    const listingRepo = {
      findBy: jest.fn().mockResolvedValue(
        overrides?.listings ?? [
          {
            id: 4,
            title: 'MacBook Pro',
            price: 500000,
            category: 'Electronics',
            condition: 'Like New',
            image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
          },
        ],
      ),
    };

    const userRepo = {
      findOneBy: jest.fn().mockResolvedValue({
        id: 10,
        email: 'buyer@uniben.edu',
      }),
    };

    const orderRepo = {
      findOne: jest.fn().mockResolvedValue(overrides?.existingOrder ?? null),
      findOneBy: jest.fn().mockResolvedValue(overrides?.orderBySession ?? null),
      create: jest.fn((data) => ({ ...data })),
      save: jest.fn(async (order) => {
        if (!order.id) order.id = 99;
        savedOrders.push({ ...order });
        return order;
      }),
    };

    const eventRepo = {
      findOneBy: jest.fn().mockResolvedValue(
        overrides?.webhookEventExists ? { id: 1, eventId: 'evt_dup' } : null,
      ),
      save: jest.fn(async (ev) => {
        savedEvents.push(ev);
        return ev;
      }),
    };

    const dataSource = {
      transaction: jest.fn(async (cb: any) =>
        cb({
          getRepository: (entity: any) => {
            if (entity.name === 'ProcessedWebhookEvent') return eventRepo;
            return orderRepo;
          },
        }),
      ),
    };

    const service = new PaymentService(
      mockConfigService as any,
      dataSource as any,
      listingRepo as any,
      userRepo as any,
      orderRepo as any,
    );

    const stripeMock = {
      checkout: {
        sessions: {
          create: jest.fn().mockResolvedValue({
            id: 'cs_test_123',
            url: 'https://checkout.stripe.com/c/pay/cs_test_123',
            status: 'open',
            payment_status: 'unpaid',
          }),
          retrieve: jest.fn().mockResolvedValue({
            id: 'cs_test_123',
            status: 'open',
            payment_status: 'paid',
            payment_intent: 'pi_test_123',
          }),
          expire: jest.fn().mockResolvedValue({ id: 'cs_test_123' }),
        },
      },
      webhooks: {
        constructEvent: jest.fn(),
      },
    };

    (service as any).stripe = stripeMock;

    return {
      service,
      stripeMock,
      orderRepo,
      eventRepo,
      savedOrders,
      savedEvents,
    };
  }

  it('computes line-item prices strictly from DB listings, ignoring client price tampering', async () => {
    const { service, stripeMock, savedOrders } = createHarness();

    const result = await service.createCheckoutSession(
      { items: [{ listingId: 4, quantity: 2 }], idempotencyKey: 'idem-1' },
      10,
    );

    expect(result.sessionId).toBe('cs_test_123');
    expect(stripeMock.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        line_items: [
          expect.objectContaining({
            price_data: expect.objectContaining({
              currency: 'ngn',
              unit_amount: 50000000, // 500,000 NGN * 100 kobo
            }),
            quantity: 2,
          }),
        ],
        metadata: { orderId: '99', userId: '10' },
      }),
      { idempotencyKey: 'cc_order_10_idem-1' },
    );
    expect(savedOrders[0].totalAmount).toBe(1000000);
  });

  it('returns existing open checkout session on duplicate idempotency key', async () => {
    const { service, stripeMock } = createHarness({
      existingOrder: {
        id: 55,
        userId: 10,
        status: 'pending',
        stripeSessionId: 'cs_existing_55',
      },
    });
    stripeMock.checkout.sessions.retrieve.mockResolvedValueOnce({
      id: 'cs_existing_55',
      url: 'https://checkout.stripe.com/c/pay/cs_existing_55',
      status: 'open',
    });

    const result = await service.createCheckoutSession(
      { items: [{ listingId: 4, quantity: 1 }], idempotencyKey: 'dup-click' },
      10,
    );

    expect(result.sessionId).toBe('cs_existing_55');
    expect(stripeMock.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it('rejects webhooks with invalid signatures', async () => {
    const { service, stripeMock } = createHarness();
    stripeMock.webhooks.constructEvent.mockImplementation(() => {
      throw new Error('Invalid sig');
    });

    await expect(
      service.handleWebhook(Buffer.from('{}'), 'bad_sig'),
    ).rejects.toThrow(BadRequestException);
  });

  it('handles checkout.session.completed idempotently and updates order to paid', async () => {
    const order = {
      id: 99,
      userId: 10,
      status: 'pending',
      stripeSessionId: 'cs_test_123',
      stripePaymentIntentId: null,
      customerEmail: null,
      paidAt: null,
    };
    const { service, stripeMock, orderRepo } = createHarness({
      orderBySession: order,
    });

    stripeMock.webhooks.constructEvent.mockReturnValue({
      id: 'evt_paid_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_123',
          payment_status: 'paid',
          payment_intent: 'pi_test_123',
          customer_details: { email: 'buyer@uniben.edu' },
        } as unknown as Stripe.Checkout.Session,
      },
    });

    const res = await service.handleWebhook(Buffer.from('{}'), 'valid_sig');
    expect(res).toEqual({ received: true, duplicate: false });
    expect(order.status).toBe('paid');
    expect(order.stripePaymentIntentId).toBe('pi_test_123');
    expect(orderRepo.save).toHaveBeenCalled();
  });

  it('skips duplicate webhook events safely', async () => {
    const { service, stripeMock, orderRepo } = createHarness({
      webhookEventExists: true,
    });
    stripeMock.webhooks.constructEvent.mockReturnValue({
      id: 'evt_dup',
      type: 'checkout.session.completed',
      data: { object: {} },
    });

    const res = await service.handleWebhook(Buffer.from('{}'), 'valid_sig');
    expect(res).toEqual({ received: true, duplicate: true });
    expect(orderRepo.save).not.toHaveBeenCalled();
  });

  it('prevents IDOR when another user queries checkout session', async () => {
    const { service, orderRepo } = createHarness();
    orderRepo.findOne.mockResolvedValue({
      id: 99,
      userId: 10,
      status: 'paid',
      stripeSessionId: 'cs_test_123',
    });

    await expect(
      service.getCheckoutSessionForUser('cs_test_123', 999, 'user'),
    ).rejects.toThrow(ForbiddenException);
  });
});
