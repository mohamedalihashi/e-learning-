export type PaymentRequest = {
  userId: string;
  courseId: string;
  amountMinor: number;
  currency: string;
  phoneNumber: string;
  method: 'EVC_PLUS' | 'ZAAD' | 'SANDBOX';
  idempotencyKey: string;
};

export type PaymentProviderResult = {
  providerReference: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  sanitizedPayload: Record<string, unknown>;
};

export interface PaymentProvider {
  createPayment(request: PaymentRequest): Promise<PaymentProviderResult>;
  verifyCallback(headers: Record<string, string | string[] | undefined>, body: unknown): Promise<boolean>;
}

export class SandboxPaymentProvider implements PaymentProvider {
  async createPayment(request: PaymentRequest): Promise<PaymentProviderResult> {
    return {
      providerReference: `sandbox_${request.idempotencyKey}`,
      status: 'SUCCESS',
      sanitizedPayload: {
        mode: 'sandbox',
        method: request.method,
        amountMinor: request.amountMinor,
        currency: request.currency,
        phoneNumber: maskPhone(request.phoneNumber)
      }
    };
  }

  async verifyCallback(_headers: Record<string, string | string[] | undefined>, body: unknown): Promise<boolean> {
    if (!body || typeof body !== 'object') {
      return false;
    }
    const payload = body as { providerReference?: unknown; status?: unknown };
    return typeof payload.providerReference === 'string' && payload.status === 'SUCCESS';
  }
}

export class WaafiPayDocumentationRequiredProvider implements PaymentProvider {
  async createPayment(): Promise<PaymentProviderResult> {
    throw new Error(
      'WaafiPay real integration requires official endpoint, fields, callback, and signature documentation.'
    );
  }

  async verifyCallback(): Promise<boolean> {
    return false;
  }
}

export function getPaymentProvider(): PaymentProvider {
  const mode = (process.env.WAAFIPAY_MODE ?? 'sandbox').toLowerCase();
  if (mode === 'live') {
    return new WaafiPayDocumentationRequiredProvider();
  }
  return new SandboxPaymentProvider();
}

function maskPhone(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  if (digits.length < 4) {
    return '****';
  }
  return `${'*'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}
