import content from '@/data/brand-content.json';

const featureTranslations = new Map(content.id.pricing.tiers.flatMap((tier, index) =>
  tier.features.map((feature, featureIndex) => [feature, content.en.pricing.tiers[index].features[featureIndex]])
));
featureTranslations.set('POS Kasir & Pemindaian Barcode', 'POS Register & Barcode Scanning');

export function localizePlanFeature(feature, lang) {
  if (lang !== 'en' || typeof feature !== 'string') return feature;
  if (featureTranslations.has(feature)) return featureTranslations.get(feature);
  return feature
    .replace(/^Hingga (\d+) Cabang Toko Emas$/, 'Up to $1 Store Locations')
    .replace(/^Hingga (\d+) Akun Pengguna$/, 'Up to $1 User Accounts');
}

export function isTrialPlan(plan) {
  return plan.is_trial === true || (plan.plan || plan.name || '').toLowerCase() === 'trial';
}

function getPriceDetails(plan, pricing, lang, billingCycle) {
  const monthly = Number(plan.price_monthly) || 0;
  const yearly = Number(plan.price_yearly) || 0;
  const annual = billingCycle === 'yearly';
  const amount = annual ? yearly : monthly;
  const quote = annual && monthly > 0 && yearly <= 0;

  return {
    price: amount > 0 ? `Rp ${amount.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}`
      : quote ? pricing.annualQuote : (lang === 'id' ? 'Kustom' : 'Custom'),
    period: amount > 0 ? (annual ? pricing.periodYear : pricing.periodMonth) : '',
    billingCycle: amount > 0 || quote ? billingCycle : undefined,
    savesTwoMonths: annual && monthly > 0 && yearly === monthly * 10,
    quote,
  };
}

export function getPaidPlanTiers(plans, pricing, lang, billingCycle = 'monthly') {
  const fallback = pricing?.tiers || [];
  const paid = Array.isArray(plans) ? plans.filter(plan => !isTrialPlan(plan)) : [];
  if (!paid.length) {
    return fallback.map(tier => ({ ...tier, ...getPriceDetails(tier, pricing, lang, billingCycle) }));
  }

  return paid.map(plan => {
    const key = (plan.plan || plan.name || '').toLowerCase();
    const localized = fallback.find(tier => tier.name.toLowerCase() === key || tier.name.toLowerCase() === (plan.display_name || '').toLowerCase());
    const featured = Boolean(plan.featured || plan.is_popular || localized?.featured);
    return {
      name: lang === 'id' && localized ? localized.name : plan.display_name || plan.name || plan.plan,
      tagline: lang === 'id' && localized ? localized.tagline : plan.tagline || plan.description || localized?.tagline,
      ...getPriceDetails(plan, pricing, lang, billingCycle),
      featured,
      badge: featured ? localized?.badge || pricing?.popularBadge : null,
      features: (lang === 'id' && localized?.features?.length ? localized.features : plan.features || localized?.features || []).map(feature => localizePlanFeature(feature, lang)),
      ctaText: localized?.ctaText || (lang === 'id' ? 'Beli Paket' : 'Buy Package'),
    };
  });
}
