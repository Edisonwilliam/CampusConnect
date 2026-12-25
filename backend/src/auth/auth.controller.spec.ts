import { jest } from '@jest/globals';

jest.unstable_mockModule('@nestjs/throttler', () => ({
  Throttle: () => () => undefined,
  SkipThrottle: () => () => undefined,
}));

const { AuthController } = await import('./auth.controller');

describe('AuthController', () => {
  it('should be defined and set httpOnly cookie on login', async () => {
    const mockAuthService = {
      login: jest.fn<any>().mockResolvedValue({
        access_token: 'jwt_token',
        user: { id: 1, email: 'ada@uniben.edu' },
      }),
    };
    const mockCaptchaService = { createChallenge: jest.fn() };
    const mockConfigService = {
      get: jest.fn((key: string) =>
        key === 'NODE_ENV' ? 'production' : undefined,
      ),
    };

    const controller = new AuthController(
      mockAuthService as any,
      mockCaptchaService as any,
      mockConfigService as any,
    );

    const mockRes = { cookie: jest.fn(), clearCookie: jest.fn() };
    const res = await controller.login(
      { email: 'ada@uniben.edu', password: 'Password123' },
      mockRes as any,
    );

    expect(res).toEqual({ user: { id: 1, email: 'ada@uniben.edu' } });
    expect(mockRes.cookie).toHaveBeenCalledWith(
      'cc_session',
      'jwt_token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'none',
        secure: true,
      }),
    );
  });
});
