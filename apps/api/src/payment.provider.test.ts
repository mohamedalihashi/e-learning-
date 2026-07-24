import { describe, expect, it } from 'vitest';
import { SandboxPaymentProvider } from './providers/payment.provider';

describe('SandboxPaymentProvider', () => {
  it('marks sandbox payments as successful', async () => {
    const provider = new SandboxPaymentProvider();
    const result = await provider.createPayment({
      userId: 'user_1',
      courseId: 'course_1',
      amountMinor: 2500,
      currency: 'USD',
      phoneNumber: '615551234',
      method: 'EVC_PLUS',
      idempotencyKey: 'idem_test_key_001'
    });

    expect(result.status).toBe('SUCCESS');
    expect(result.providerReference).toBe('sandbox_idem_test_key_001');
    expect(result.sanitizedPayload.phoneNumber).toBe('*****1234');
  });
});
