/**
 * Central site configuration.
 * Replace the default values below (or set the matching NEXT_PUBLIC_* env vars
 * in `.env.local`) before deploying to production.
 */
export const SITE_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || 'DirectDealer',
  /** Admin WhatsApp number in E.164 digits without "+" (format: 9198XXXXXXXX) */
  adminWhatsApp:
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP?.replace(/\D/g, '') || '919318432356',
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://directdealer.in'
  ).replace(/\/$/, ''),
  tagline: 'Direct access to local property dealers across Delhi NCR.',
  description:
    'Browse 423 local property dealers across Rohini, Dwarka, Noida, and Gurugram with direct phone numbers, WhatsApp links, Google Maps locations, ratings, and review counts—all on one fast page.',
  datasetLabel: 'Google Maps local directory snapshot',
  datasetUpdatedLabel: 'Dec 24, 2026',
  lastUpdated: '2026-12-24',
  copyrightYear: 2026,
} as const;

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const local =
    digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;

  if (local.length === 10 && /^[6-9]/.test(local)) {
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }

  if (local.length === 10 && local.startsWith('11')) {
    return `011 ${local.slice(2, 6)} ${local.slice(6)}`;
  }

  if (local.length === 10 && (local.startsWith('120') || local.startsWith('124'))) {
    return `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }

  return phone;
}

export function getTelHref(phoneE164: string): string {
  const digits = phoneE164.replace(/\D/g, '');
  if (digits.length === 10) {
    return `tel:+91${digits}`;
  }
  return `tel:+${digits}`;
}

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const cleanDigits = whatsappDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function buildAgencyOnboardingUrl(areaName?: string): string {
  const context = areaName ? ` in ${areaName}` : '';
  const message = `Hi ${SITE_CONFIG.brandName}, I would like to add or update my property agency${context} in the directory. Please share details.`;
  return buildWhatsAppUrl(SITE_CONFIG.adminWhatsApp, message);
}

export function getAgencyInitials(agencyName: string): string {
  const cleaned = agencyName
    .replace(/\b(and|&|the|of|in|pvt|ltd|private|limited)\b/gi, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PD';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getWebsiteLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host.includes('instagram.com')) return 'Instagram';
    if (host.includes('facebook.com')) return 'Facebook';
    if (host.includes('youtube.com')) return 'YouTube';
    if (host.includes('justdial.com')) return 'Justdial';
    if (host === 'wa.me') return 'WhatsApp Link';
    if (host === 'forms.gle') return 'Inquiry Form';
    if (host === 'sites.google.com') return 'Google Site';
    return host;
  } catch {
    return 'Website';
  }
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}
