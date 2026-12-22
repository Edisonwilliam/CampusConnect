import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';

export type OutboxEntry = {
  to: string;
  subject: string;
  actionUrl: string;
  type: 'verify-email' | 'reset-password' | 'order-confirmation';
  createdAt: string;
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly fromAddress: string;
  private readonly isProduction: boolean;

  constructor(private readonly configService: ConfigService) {
    this.isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT', '587'));
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    this.fromAddress = this.configService.get<string>(
      'SMTP_FROM',
      'CampusConnect <no-reply@campusconnect.local>',
    );

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const verifyUrl = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;

    await this.deliver({
      to,
      subject: 'Verify your CampusConnect account',
      actionUrl: verifyUrl,
      type: 'verify-email',
      html: `<p>Welcome to CampusConnect.</p><p>Verify your email by opening: <a href="${verifyUrl}">Verify Email</a></p><p>This link expires in 24 hours.</p>`,
    });
  }

  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

    await this.deliver({
      to,
      subject: 'Reset your CampusConnect password',
      actionUrl: resetUrl,
      type: 'reset-password',
      html: `<p>You requested a password reset for CampusConnect.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`,
    });
  }

  private async deliver(payload: {
    to: string;
    subject: string;
    actionUrl: string;
    type: OutboxEntry['type'];
    html: string;
  }): Promise<void> {
    if (this.transporter) {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });
      this.logger.log(`Dispatched ${payload.type} email`);
      return;
    }

    if (!this.isProduction) {
      const outboxDir = path.join(process.cwd(), '.dev-mail');
      fs.mkdirSync(outboxDir, { recursive: true });
      const outboxFile = path.join(outboxDir, 'outbox.json');
      let entries: OutboxEntry[] = [];
      try {
        if (fs.existsSync(outboxFile)) {
          entries = JSON.parse(fs.readFileSync(outboxFile, 'utf8'));
        }
      } catch {
        entries = [];
      }
      entries.unshift({
        to: payload.to,
        subject: payload.subject,
        actionUrl: payload.actionUrl,
        type: payload.type,
        createdAt: new Date().toISOString(),
      });
      fs.writeFileSync(
        outboxFile,
        JSON.stringify(entries.slice(0, 50), null, 2),
      );
      this.logger.warn(
        `SMTP not configured; wrote ${payload.type} email to .dev-mail/outbox.json`,
      );
      return;
    }

    this.logger.error(
      `SMTP is not configured in production; failed to send ${payload.type}`,
    );
  }
}
