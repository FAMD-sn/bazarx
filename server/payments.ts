import crypto from 'node:crypto';

export type PaymentProviderStatus = 'UNCONFIGURED_REQUIRES_EXTERNAL_ACTION' | 'CONFIGURED';

export interface PaymentIntentInput {
  idempotencyKey: string;
  amountUsd: number;
  purpose: 'SUBSCRIPTION' | 'AD_BOOKING';
  referenceId: string;
  businessId: string;
  description: string;
}

export interface PaymentIntentResult {
  paymentId: string;
  provider: string;
  status: 'PENDING_EXTERNAL_PAYMENT' | 'REQUIRES_EXTERNAL_ACTION';
  mode: PaymentProviderStatus;
  message: string;
  externalProviders: Array<{
    name: string;
    country: 'UZ' | 'TJ' | 'INTL';
    status: 'REQUIRES_EXTERNAL_ACTION';
    note: string;
  }>;
}

export interface PaymentAdapter {
  getStatus(): {
    mode: PaymentProviderStatus;
    configuredProvider: string | null;
    webhookSecretPresent: boolean;
    message: string;
  };
  createIntent(input: PaymentIntentInput): PaymentIntentResult;
  verifyWebhookSignature(rawBody: string, signatureHeader?: string): boolean;
}

export class ModularPaymentAdapter implements PaymentAdapter {
  private readonly providerKey = process.env.PAYMENT_PROVIDER_KEY?.trim() || '';
  private readonly webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET?.trim() || '';

  getStatus() {
    const isConfigured = this.providerKey.length > 0 && this.webhookSecret.length > 0;
    return {
      mode: (isConfigured ? 'CONFIGURED' : 'UNCONFIGURED_REQUIRES_EXTERNAL_ACTION') as PaymentProviderStatus,
      configuredProvider: isConfigured ? 'EXTERNAL_GATEWAY' : null,
      webhookSecretPresent: this.webhookSecret.length > 0,
      message: isConfigured
        ? 'External payment adapter credentials detected. Live settlement requires verified merchant agreement and webhook URL registration.'
        : 'Production payment processing requires legal entity registration, merchant contracts (Payme / Click / Uzum / Alif / DC), and API keys configured in server environment.',
    };
  }

  createIntent(input: PaymentIntentInput): PaymentIntentResult {
    const paymentId = `pay_${crypto.createHash('sha256').update(input.idempotencyKey).digest('hex').slice(0, 14)}`;
    const status = this.getStatus();

    return {
      paymentId,
      provider: status.configuredProvider || 'UNCONFIGURED_ADAPTER',
      status: status.mode === 'CONFIGURED' ? 'PENDING_EXTERNAL_PAYMENT' : 'REQUIRES_EXTERNAL_ACTION',
      mode: status.mode,
      message:
        status.mode === 'CONFIGURED'
          ? 'Payment intent recorded and awaiting gateway webhook confirmation.'
          : 'No live payment was charged. This invoice is logged in the BAZARX service ledger pending external merchant gateway onboarding (Payme / Click / Uzum / Alif / Dushanbe City).',
      externalProviders: [
        {
          name: 'Payme',
          country: 'UZ',
          status: 'REQUIRES_EXTERNAL_ACTION',
          note: 'Merchant agreement + UZ legal entity + API key',
        },
        {
          name: 'Click',
          country: 'UZ',
          status: 'REQUIRES_EXTERNAL_ACTION',
          note: 'Merchant ID, Service ID, Secret Key',
        },
        {
          name: 'Uzum Bank / Apelsin',
          country: 'UZ',
          status: 'REQUIRES_EXTERNAL_ACTION',
          note: 'Corporate contract + webhook verification',
        },
        {
          name: 'Alif Bank / Alif Mobi',
          country: 'TJ',
          status: 'REQUIRES_EXTERNAL_ACTION',
          note: 'TJ merchant agreement + signing credentials',
        },
        {
          name: 'Dushanbe City (DC)',
          country: 'TJ',
          status: 'REQUIRES_EXTERNAL_ACTION',
          note: 'Acquiring contract + API credentials',
        },
      ],
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader?: string): boolean {
    if (!this.webhookSecret || !signatureHeader) return false;
    const expected = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHeader, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
}
