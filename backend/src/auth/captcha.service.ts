import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class CaptchaService {
  private readonly usedNonces = new Map<string, number>();

  constructor(private readonly configService: ConfigService) {}

  private getSecret(): string {
    const base = this.configService.get<string>('JWT_SECRET');
    if (!base) {
      throw new Error('JWT_SECRET is required for captcha signing');
    }
    return `${base}:campus-connect-captcha`;
  }

  getMode(): { mode: 'turnstile' | 'recaptcha' | 'challenge'; siteKey?: string } {
    const externalEnabled =
      this.configService.get<string>('ENABLE_EXTERNAL_CAPTCHA') === 'true';
    if (
      externalEnabled &&
      this.configService.get<string>('TURNSTILE_SECRET_KEY')
    ) {
      return {
        mode: 'turnstile',
        siteKey: this.configService.get<string>('TURNSTILE_SITE_KEY'),
      };
    }
    if (
      externalEnabled &&
      this.configService.get<string>('RECAPTCHA_SECRET_KEY')
    ) {
      return {
        mode: 'recaptcha',
        siteKey: this.configService.get<string>('RECAPTCHA_SITE_KEY'),
      };
    }
    return { mode: 'challenge' };
  }

  createChallenge() {
    const a = crypto.randomInt(2, 19);
    const b = crypto.randomInt(2, 19);
    const nonce = crypto.randomBytes(12).toString('hex');
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const expected = a + b;
    const payload = `${nonce}.${expiresAt}.${expected}`;
    const sig = crypto
      .createHmac('sha256', this.getSecret())
      .update(payload)
      .digest('hex');

    return {
      mode: this.getMode().mode,
      siteKey: this.getMode().siteKey,
      challenge: {
        nonce,
        expiresAt,
        question: `What is ${a} + ${b}?`,
        token: `${nonce}.${expiresAt}.${sig}`,
      },
    };
  }

  async verify(captchaToken: string, remoteIp?: string): Promise<void> {
    if (!captchaToken || typeof captchaToken !== 'string') {
      throw new BadRequestException('Human verification failed');
    }

    const externalEnabled =
      this.configService.get<string>('ENABLE_EXTERNAL_CAPTCHA') === 'true';

    const turnstileSecret = externalEnabled
      ? this.configService.get<string>('TURNSTILE_SECRET_KEY')
      : undefined;
    if (turnstileSecret) {
      const ok = await this.verifyExternal(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        turnstileSecret,
        captchaToken,
        remoteIp,
      );
      if (!ok) {
        throw new BadRequestException('CAPTCHA verification failed');
      }
      return;
    }

    const recaptchaSecret = externalEnabled
      ? this.configService.get<string>('RECAPTCHA_SECRET_KEY')
      : undefined;
    if (recaptchaSecret) {
      const ok = await this.verifyExternal(
        'https://www.google.com/recaptcha/api/siteverify',
        recaptchaSecret,
        captchaToken,
        remoteIp,
      );
      if (!ok) {
        throw new BadRequestException('CAPTCHA verification failed');
      }
      return;
    }

    // Fallback: verify signed server-side challenge "<nonce>.<expiresAt>.<sig>:<answer>"
    const parts = captchaToken.split(':');
    if (parts.length !== 2) {
      throw new BadRequestException('Invalid verification challenge');
    }

    const [signedToken, rawAnswer] = parts;
    const tokenParts = signedToken.split('.');
    if (tokenParts.length !== 3) {
      throw new BadRequestException('Invalid verification challenge');
    }

    const [nonce, expiresAtStr, sig] = tokenParts;
    const expiresAt = Number(expiresAtStr);
    const answer = Number(rawAnswer.trim());

    if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
      throw new BadRequestException(
        'Verification challenge expired. Please refresh and try again.',
      );
    }

    if (!Number.isInteger(answer)) {
      throw new BadRequestException('Invalid verification answer');
    }

    this.pruneUsedNonces();
    if (this.usedNonces.has(nonce)) {
      throw new BadRequestException(
        'Verification challenge already used. Please request a new one.',
      );
    }

    const expectedPayload = `${nonce}.${expiresAt}.${answer}`;
    const expectedSig = crypto
      .createHmac('sha256', this.getSecret())
      .update(expectedPayload)
      .digest('hex');

    const sigBuf = Buffer.from(sig, 'hex');
    const expBuf = Buffer.from(expectedSig, 'hex');

    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      throw new BadRequestException('Incorrect verification answer');
    }

    this.usedNonces.set(nonce, expiresAt);
  }

  private pruneUsedNonces() {
    const now = Date.now();
    for (const [key, exp] of this.usedNonces.entries()) {
      if (exp < now) {
        this.usedNonces.delete(key);
      }
    }
  }

  private async verifyExternal(
    endpoint: string,
    secret: string,
    response: string,
    remoteIp?: string,
  ): Promise<boolean> {
    const params = new URLSearchParams({ secret, response });
    if (remoteIp) params.set('remoteip', remoteIp);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  }
}
