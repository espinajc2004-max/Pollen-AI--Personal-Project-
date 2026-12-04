import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import { Environment, type EnvironmentVariables } from '../../../config/env.validation.js';

export interface LinkEmail {
  to: string;
  subject: string;
  intro: string;
  button: string;
  outro: string;
  url: string;
}

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly transport?: Transporter;

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    const resendKey = config.get('RESEND_API_KEY', { infer: true });
    const url =
      config.get('SMTP_URL', { infer: true }) ??
      (resendKey && `smtps://resend:${encodeURIComponent(resendKey)}@smtp.resend.com:465`);
    const testing = config.get('NODE_ENV', { infer: true }) === Environment.Test;
    this.transport =
      url && !testing ? createTransport(url, { from: config.get('MAIL_FROM', { infer: true }) }) : undefined;
  }

  async sendLink({ to, subject, intro, button, outro, url }: LinkEmail): Promise<void> {
    if (!this.transport) {
      this.logger.warn(
        `No mail transport (SMTP_URL unset, or NODE_ENV=test), so "${subject}" for ${to} was not mailed. Link: ${url}`,
      );
      return;
    }
    await this.transport.sendMail({
      to,
      subject,
      text: `${intro}\n\n${button}: ${url}\n\n${outro}`,
      html: `<p>${intro}</p><p><a href="${url}">${button}</a></p><p>${outro}</p>`,
    });
  }
}
