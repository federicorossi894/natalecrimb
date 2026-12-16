import { describe, expect, it } from 'vitest';
import { CAMPAIGN, LIVE_PROVIDER_READINESS, assertCampaignPayment, assertHistoricalProvider, assertCampaignRpc, campaignCapabilities, campaignPaymentMethods, type ProviderReadiness } from '@/lib/campaign';

const ready = { payments: true, cash: true, purchaseWishQR: true, liveData: true };
const providers: ProviderReadiness = {
  sumup: { implemented: true, configured: true, webhookVerified: true },
  paypal: { implemented: true, configured: true, webhookVerified: true },
};
describe('Verified providers and explicit payment execution', () => {
  it('authenticated credentials alone never authorize either provider in LIVE', () => {
    expect(LIVE_PROVIDER_READINESS.sumup.configured).toBe(true);
    expect(LIVE_PROVIDER_READINESS.paypal.configured).toBe(true);
    for (const mode of ['BASIC', 'ADVANCED_1', 'ADVANCED_2'] as const) {
      const c = campaignCapabilities(mode, { ...ready, cash: false }, undefined, undefined, {sumup:{...providers.sumup,webhookVerified:false},paypal:{...providers.paypal,webhookVerified:false}});
      expect(campaignPaymentMethods(c)).toEqual([]);
      expect(() => assertCampaignPayment('sumup', 'live', c)).toThrow();
      expect(() => assertCampaignPayment('paypal', 'live', c)).toThrow();
    }
  });
  it('DEMO retains SumUp/PayPal simulators and cash, never live execution', () => {
    const demo=campaignCapabilities('DEMO');
    expect(campaignPaymentMethods(demo)).toEqual(['sumup', 'cash']);
    expect(() => assertCampaignPayment('sumup', 'demo', demo)).not.toThrow();
    expect(() => assertCampaignPayment('sumup', 'live', demo)).toThrow();
    expect(() => assertCampaignPayment('cash', 'live', demo)).toThrow();
  });
  it.each(['BASIC', 'ADVANCED_1', 'ADVANCED_2'] as const)('%s uses the verified online providers', mode => {
    expect(campaignPaymentMethods(campaignCapabilities(mode))).toEqual(['sumup']);
  });
  it.each(['BASIC', 'ADVANCED_1', 'ADVANCED_2'] as const)('%s ready offers verified online methods and tier-appropriate cash', mode => {
    const c = campaignCapabilities(mode, ready, undefined, undefined, providers);
    expect(c.livePayments).toBe(true);
    expect(campaignPaymentMethods(c)).toEqual(mode === 'BASIC' ? ['sumup'] : ['sumup', 'cash']);
    expect(() => assertCampaignPayment('sumup', 'live', c)).not.toThrow();
    // PayPal is retired for new payments but stays readable for orders that already exist.
    expect(() => assertCampaignPayment('paypal', 'live', c)).toThrow('Metodo di pagamento non disponibile');
    expect(c.liveOnlineProviders).toEqual(['sumup', 'paypal']);
    expect(() => assertHistoricalProvider('paypal', c)).not.toThrow();
    expect(() => assertHistoricalProvider('paypal', campaignCapabilities('DEMO'))).toThrow();
    expect(() => assertCampaignPayment('paypal', 'demo', c)).toThrow();
    expect(() => assertCampaignRpc('hang_ornament', 'public', c)).toThrow();
  });
  it('BASIC offers only the individual verified provider, not cash', () => {
    const c = campaignCapabilities('BASIC', ready, undefined, undefined, { ...providers, paypal: { ...providers.paypal, webhookVerified: false } });
    expect(campaignPaymentMethods(c)).toEqual(['sumup']);
    expect(() => assertCampaignPayment('paypal', 'live', c)).toThrow();
    expect(() => assertCampaignPayment('cash', 'live', c)).toThrow();
  });
  it.each(['implemented', 'configured', 'webhookVerified'] as const)('missing %s denies a provider even with global readiness', key => {
    const unavailable = { implemented: true, configured: true, webhookVerified: true, [key]: false };
    const c = campaignCapabilities('BASIC', ready, undefined, undefined, { sumup: unavailable, paypal: unavailable });
    expect(c.livePayments).toBe(false);
    expect(campaignPaymentMethods(c)).toEqual([]);
    expect(() => assertCampaignPayment('sumup', 'live', c)).toThrow();
  });
  it('provider readiness cannot bypass global payment/data readiness', () => {
    for (const r of [{ ...ready, payments: false }, { ...ready, liveData: false }]) expect(campaignPaymentMethods(campaignCapabilities('BASIC', r, undefined, undefined, providers))).toEqual([]);
  });
  it('DEMO never promotes providers to real even with readiness injected', () => {
    const c = campaignCapabilities('DEMO', ready, undefined, undefined, providers);
    expect(c.liveOnlineProviders).toEqual([]);
    expect(campaignPaymentMethods(c)).toEqual(['sumup', 'cash']);
    expect(() => assertCampaignPayment('paypal', 'live', c)).toThrow();
  });
  it.each(['ADVANCED_1', 'ADVANCED_2'] as const)('%s cash readiness is independent from online provider readiness', mode => {
    const c = campaignCapabilities(mode, ready, undefined, undefined, {sumup:{...providers.sumup,webhookVerified:false},paypal:{...providers.paypal,webhookVerified:false}});
    expect(campaignPaymentMethods(c)).toEqual(['cash']);
    expect(() => assertCampaignPayment('cash', 'live', c)).not.toThrow();
    expect(() => assertCampaignPayment('sumup', 'live', c)).toThrow();
  });
});