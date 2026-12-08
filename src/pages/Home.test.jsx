import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { getSubscriptionPlans, getInitialCachedPlanResult } from '@/services/planService';
import { getPaidPlanTiers } from '@/services/planPresentation';
import { getTrialUrl } from '@/services/conversionLinks';
import content from '@/data/brand-content.json';
import Home from './Home';

let mockLang = 'id';
jest.mock('@/context/AppContext', () => ({
  useApp: () => ({ t: require('../data/brand-content.json')[mockLang], lang: mockLang }),
}));
jest.mock('@/services/planService', () => ({ getSubscriptionPlans: jest.fn(), getInitialCachedPlanResult: jest.fn() }));
jest.mock('@/components/GoldPriceReference', () => () => null);

const plans = [
  { plan: 'trial', display_name: 'Trial', price_monthly: 0, is_trial: true },
  { plan: 'starter', display_name: 'Starter', price_monthly: 499000, price_yearly: 4990001 },
  { plan: 'professional', display_name: 'Professional', price_monthly: 1199000, price_yearly: 11990000, is_popular: true },
  { plan: 'enterprise', display_name: 'Enterprise', price_monthly: 0 },
];
let container;
let root;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  mockLang = 'id';
  getInitialCachedPlanResult.mockReturnValue({ data: null, status: 'static' });
  getSubscriptionPlans.mockResolvedValue({ data: plans, status: 'live' });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  delete global.IS_REACT_ACT_ENVIRONMENT;
});

test('live Trial plan uses signup while each paid package opens WhatsApp with its own name', async () => {
  await act(async () => root.render(<Home />));
  expect(container.querySelector('[data-testid="hero-primary-cta"]').href).toBe('https://app.berkahemas.web.id/start-trial?lang=id');
  expect(container.querySelector('[data-testid="trial-offer"]').textContent).toContain('Gratis 1 minggu');
  const purchases = [...container.querySelectorAll('[data-testid="purchase-plan"]')];
  expect(purchases).toHaveLength(3);
  purchases.forEach((link, index) => {
    const url = new URL(link.href);
    expect(url.hostname).toBe('wa.me');
    expect(url.pathname).toBe('/6287777809578');
    expect(url.searchParams.get('text')).toContain(plans[index + 1].display_name);
    expect(link.textContent).toContain('Beli');
  });
  expect(container.querySelector('#pricing').textContent).not.toContain('Beli Trial');
});

test('English signup preserves language and paid fallback remains available when the API is unavailable', async () => {
  mockLang = 'en';
  getSubscriptionPlans.mockResolvedValue({ data: null, status: 'static' });
  await act(async () => root.render(<Home />));
  expect(container.querySelector('[data-testid="hero-primary-cta"]').href).toBe('https://app.berkahemas.web.id/start-trial?lang=en');
  const purchases = [...container.querySelectorAll('[data-testid="purchase-plan"]')];
  expect(purchases).toHaveLength(3);
  expect(purchases[0].textContent).toContain('Buy Starter');
  expect(new URL(purchases[0].href).searchParams.get('text')).toContain('buy the Starter (monthly) package');
  expect(container.querySelector('[data-testid="pricing-status"]').textContent).toContain('Reference package prices');
  const annualButton = container.querySelectorAll('[aria-label="Billing period"] button')[1];
  await act(async () => annualButton.click());
  expect(container.querySelector('#pricing').textContent).toContain('Rp 4,990,000/ year');
  expect(new URL(purchases[0].href).searchParams.get('text')).toContain('buy the Starter (annual) package');
});

test('English live pricing translates known API labels without dropping new features or changing quotas', () => {
  const tiers = getPaidPlanTiers([{ plan: 'starter', price_monthly: 499000, features: [
    'Hingga 7 Cabang Toko Emas', 'Hingga 15 Akun Pengguna',
    'POS Kasir & Pemindaian Barcode', 'Buyback Emas & Riwayat Transaksi', 'Custom feature',
  ] }], content.en.pricing, 'en');
  expect(tiers[0].features).toEqual([
    'Up to 7 Store Locations', 'Up to 15 User Accounts',
    'POS Register & Barcode Scanning', 'Gold Buyback & Transaction History', 'Custom feature',
  ]);
});

test('billing options switch to live annual prices and pass the selected period to WhatsApp', async () => {
  await act(async () => root.render(<Home />));
  const pricing = container.querySelector('#pricing');
  const [monthly, annual] = pricing.querySelectorAll('[aria-label="Periode langganan"] button');
  expect(monthly.getAttribute('aria-pressed')).toBe('true');
  expect(pricing.textContent).toContain('Rp 499.000/ bulan');

  await act(async () => annual.click());
  expect(annual.getAttribute('aria-pressed')).toBe('true');
  expect(pricing.textContent).toContain('Rp 4.990.001/ tahun');
  expect(pricing.textContent).toContain('Rp 11.990.000/ tahun');
  expect(pricing.textContent).toContain('Kustom');
  expect(pricing.textContent.match(/Hemat 2 bulan/g)).toHaveLength(1);
  const [starter, , enterprise] = pricing.querySelectorAll('[data-testid="purchase-plan"]');
  expect(new URL(starter.href).searchParams.get('text')).toContain('paket Starter (tahunan)');
  expect(new URL(enterprise.href).searchParams.get('text')).toContain('paket Enterprise untuk');

  await act(async () => monthly.click());
  expect(pricing.textContent).toContain('Rp 499.000/ bulan');
  expect(new URL(starter.href).searchParams.get('text')).toContain('paket Starter (bulanan)');
});

test('monthly-only live plans use a quote when annual pricing is selected', () => {
  const tiers = getPaidPlanTiers([{ ...plans[1], price_yearly: 0 }], content.id.pricing, 'id', 'yearly');
  expect(tiers[0]).toMatchObject({ price: 'Hubungi kami', period: '', quote: true, billingCycle: 'yearly', savesTwoMonths: false });
});

test('Trial API rows never shift localized paid plan features', () => {
  const tiers = getPaidPlanTiers(plans, content.id.pricing, 'id');
  expect(tiers.map(tier => tier.name)).toEqual(['Starter', 'Professional', 'Enterprise']);
  expect(tiers[0].features).toEqual(content.id.pricing.tiers[0].features);
  expect(tiers[1].features).toEqual(content.id.pricing.tiers[1].features);
  expect(tiers[2].price).toBe('Kustom');
});

test('configured signup links preserve query parameters and reject unsupported protocols', () => {
  const previous = process.env.REACT_APP_TRIAL_URL;
  try {
    process.env.REACT_APP_TRIAL_URL = 'http://localhost:8000/start-trial?source=landing';
    expect(getTrialUrl('en')).toBe('http://localhost:8000/start-trial?source=landing&lang=en');
    process.env.REACT_APP_TRIAL_URL = 'javascript:alert(1)';
    expect(getTrialUrl()).toBe('https://app.berkahemas.web.id/start-trial?lang=id');
  } finally {
    if (previous === undefined) delete process.env.REACT_APP_TRIAL_URL;
    else process.env.REACT_APP_TRIAL_URL = previous;
  }
});
