import brand from '@/data/brand';

const { BRAND } = brand;

export function getTrialUrl(lang = 'id') {
  let url;
  try {
    url = new URL(process.env.REACT_APP_TRIAL_URL || `${BRAND.platformUrl}/start-trial`);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported URL');
  } catch {
    url = new URL(`${BRAND.platformUrl}/start-trial`);
  }
  url.searchParams.set('lang', lang === 'en' ? 'en' : 'id');
  return url.href;
}

export function getPurchaseUrl(planName, lang = 'id', { billingCycle, quote = false } = {}) {
  const periods = lang === 'en' ? { monthly: 'monthly', yearly: 'annual' } : { monthly: 'bulanan', yearly: 'tahunan' };
  const period = periods[billingCycle];
  const packageName = period ? `${planName} (${period})` : planName || 'ERP';
  const message = lang === 'en'
    ? `Hello BerkahEmas, I would like to ${quote ? 'ask about' : 'buy'} the ${packageName} package for my gold store.`
    : `Halo BerkahEmas, saya ingin ${quote ? 'menanyakan harga' : 'membeli'} paket ${packageName} untuk toko emas saya.`;
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;
}
