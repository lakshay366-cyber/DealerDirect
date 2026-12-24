'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  Copy,
  Globe,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  PhoneOff,
  Star,
} from 'lucide-react';
import type { Area, Dealer } from '@/lib/types';
import {
  buildWhatsAppUrl,
  formatNumber,
  getAgencyInitials,
  getTelHref,
  getWebsiteLabel,
  SITE_CONFIG,
} from '@/lib/config';
import { trackLeadClick } from '@/lib/analytics';

interface DealerCardProps {
  dealer: Dealer;
  area: Area;
  isExpanded: boolean;
  onToggleExpand: (dealerId: string) => void;
}

const AVATAR_PALETTES = [
  'bg-[#0b1f3a] text-white',
  'bg-[#1d4ed8] text-white',
  'bg-[#047857] text-white',
  'bg-[#3730a3] text-white',
  'bg-[#0e7490] text-white',
  'bg-[#b45309] text-white',
];

function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

const QUICK_INQUIRIES: Array<{
  key: string;
  label: string;
  text: (areaName: string) => string;
}> = [
  {
    key: 'buy',
    label: 'Buy',
    text: (areaName) =>
      `I am looking to buy a property in ${areaName}. Could you share available options?`,
  },
  {
    key: 'rent',
    label: 'Rent',
    text: (areaName) =>
      `I am looking for a rental property in ${areaName}. Could you share current availability?`,
  },
  {
    key: 'commercial',
    label: 'Commercial',
    text: (areaName) =>
      `I have a commercial property requirement in ${areaName}. Please share matching spaces.`,
  },
];

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function DealerCard({
  dealer,
  area,
  isExpanded,
  onToggleExpand,
}: DealerCardProps) {
  const [copiedKey, setCopiedKey] = useState<'phone' | 'address' | 'full' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const initials = getAgencyInitials(dealer.agencyName);
  const avatarTone = getAvatarTone(dealer.id);
  const panelId = `dealer-details-${dealer.id}`;
  const headingId = `dealer-heading-${dealer.id}`;
  const isTopReviewed =
    dealer.rating !== null &&
    dealer.rating >= 4.5 &&
    dealer.reviewCount !== null &&
    dealer.reviewCount >= 25;

  const telHref = dealer.phoneE164 ? getTelHref(dealer.phoneE164) : null;
  const baseWhatsAppUrl =
    dealer.isMobile && dealer.whatsapp
      ? buildWhatsAppUrl(
          dealer.whatsapp,
          `Hi ${dealer.agencyName}, I found your listing on ${SITE_CONFIG.brandName} for ${area.name}. I would like to discuss a property requirement.`
        )
      : null;

  const websiteLabel = dealer.website ? getWebsiteLabel(dealer.website) : null;

  async function handleCopy(
    key: 'phone' | 'address' | 'full',
    text: string,
    action: 'copy_phone' | 'copy_address' | 'copy_contact'
  ) {
    const ok = await copyTextSafe(text);
    if (!ok) return;

    setCopiedKey(key);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      timerRef.current = null;
    }, 2000);

    trackLeadClick({
      action,
      dealerId: dealer.id,
      dealerName: dealer.agencyName,
      areaSlug: area.slug,
      source: 'dealer_card',
    });
  }

  function handleExpandClick() {
    if (!isExpanded) {
      trackLeadClick({
        action: 'expand_details',
        dealerId: dealer.id,
        dealerName: dealer.agencyName,
        areaSlug: area.slug,
        source: 'dealer_card',
      });
    }
    onToggleExpand(dealer.id);
  }

  const fullContactSnippet = [
    dealer.agencyName,
    `Locality: ${dealer.sectorOrLocality}`,
    dealer.phoneDisplay ? `Phone: ${dealer.phoneDisplay}` : 'Phone: Not listed',
    `Address: ${dealer.address}`,
    dealer.website ? `Website: ${dealer.website}` : null,
    `Maps: ${dealer.googleMapsUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <article
      id={dealer.id}
      aria-labelledby={headingId}
      className={`dealer-card-item relative overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] duration-150 ${
        isExpanded
          ? 'border-[#1d4ed8]/60 shadow-[0px_4px_12px_-2px_rgba(11,31,58,0.1),0px_16px_36px_-14px_rgba(29,78,216,0.22)]'
          : isTopReviewed
            ? 'border-[#fde68a] shadow-[0px_1px_2px_rgba(11,31,58,0.04),0px_6px_18px_-8px_rgba(180,83,9,0.16)] hover:border-[#f59e0b] hover:shadow-[0px_6px_18px_-6px_rgba(11,31,58,0.12)]'
            : 'border-[#e2e8f0] shadow-[0px_1px_2px_rgba(11,31,58,0.04),0px_4px_14px_-6px_rgba(11,31,58,0.06)] hover:border-[#1d4ed8]/45 hover:shadow-[0px_6px_20px_-8px_rgba(11,31,58,0.12)]'
      }`}
    >
      {/* Top accent stripe for top-rated agencies */}
      {isTopReviewed && (
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#f59e0b] via-[#fbbf24] to-[#1d4ed8]"
        />
      )}

      {/* Main Card Summary */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start lg:justify-between">
          {/* Identity & Location */}
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <div
              aria-hidden="true"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-[15px] font-bold shadow-xs ${avatarTone}`}
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              {/* Name & Trust Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id={headingId}
                  className="break-words font-display text-[17px] font-bold leading-snug tracking-[-0.02em] text-[#0b1f3a] sm:text-[18px]"
                >
                  {dealer.agencyName}
                </h3>

                {isTopReviewed && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fffbeb] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-[#b45309] ring-1 ring-[#fde68a]">
                    <Award className="h-3 w-3 text-[#d97706]" aria-hidden="true" />
                    <span>Top Rated</span>
                  </span>
                )}

                {dealer.hasPhone && !dealer.isMobile && (
                  <span className="inline-flex items-center rounded-full bg-[#eef2f8] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#334155]">
                    Landline
                  </span>
                )}
              </div>

              {/* Meta Row: Sector Pill & Amber Rating Pill */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
                <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[#eff6ff] px-2.5 py-0.5 font-semibold text-[#1e40af]">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{dealer.sectorGroup}</span>
                </span>

                {dealer.rating !== null ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fffbeb] px-2.5 py-0.5 tabular-nums text-[#92400e] ring-1 ring-[#fde68a]/80">
                    <Star
                      className="h-3 w-3 shrink-0 fill-[#f59e0b] text-[#f59e0b]"
                      aria-hidden="true"
                    />
                    <span className="font-bold">{dealer.rating.toFixed(1)}</span>
                    {dealer.reviewCount !== null && (
                      <span className="font-medium text-[#b45309]">
                        ({formatNumber(dealer.reviewCount)})
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 font-medium text-[#64748b]">
                    No reviews yet
                  </span>
                )}
              </div>

              {/* Compact Address Preview */}
              <p className="mt-2.5 line-clamp-1 text-[13px] text-[#475569]">
                {dealer.address}
              </p>
            </div>
          </div>

          {/* Right Contact Summary (Desktop) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f1f5f9] pt-3 lg:shrink-0 lg:flex-col lg:items-end lg:justify-start lg:border-t-0 lg:pt-0 lg:text-right">
            {dealer.phoneDisplay ? (
              <span className="rounded-lg bg-[#f8fafc] px-2.5 py-1 font-mono text-[14px] font-semibold tabular-nums text-[#0b1f3a] ring-1 ring-[#e2e8f0]">
                {dealer.phoneDisplay}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f1f5f9] px-2.5 py-1 text-[12px] font-medium text-[#64748b]">
                <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Phone not listed</span>
              </span>
            )}

            {dealer.website && websiteLabel && (
              <a
                href={dealer.website}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackLeadClick({
                    action: 'open_website',
                    dealerId: dealer.id,
                    dealerName: dealer.agencyName,
                    areaSlug: area.slug,
                    source: 'dealer_card_meta',
                    label: dealer.websiteType,
                  })
                }
                className="inline-flex max-w-[210px] items-center gap-1 rounded-md px-1 py-0.5 text-[12px] font-semibold text-[#1d4ed8] transition-colors hover:text-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{websiteLabel}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* High-Converting Commercial Action Bar */}
        <div className="mt-4 flex flex-col gap-2 border-t border-[#f1f5f9] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            {telHref && dealer.phoneDisplay ? (
              <>
                <a
                  href={telHref}
                  onClick={() =>
                    trackLeadClick({
                      action: 'call',
                      dealerId: dealer.id,
                      dealerName: dealer.agencyName,
                      areaSlug: area.slug,
                      source: 'dealer_card',
                    })
                  }
                  aria-label={`Call ${dealer.agencyName} at ${dealer.phoneDisplay}`}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2 sm:min-h-[38px] ${
                    !baseWhatsAppUrl ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call</span>
                </a>

                {baseWhatsAppUrl && (
                  <a
                    href={baseWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackLeadClick({
                        action: 'whatsapp',
                        dealerId: dealer.id,
                        dealerName: dealer.agencyName,
                        areaSlug: area.slug,
                        source: 'dealer_card',
                      })
                    }
                    aria-label={`WhatsApp ${dealer.agencyName}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 sm:min-h-[38px]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </>
            ) : (
              <>
                <a
                  href={dealer.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackLeadClick({
                      action: 'open_maps',
                      dealerId: dealer.id,
                      dealerName: dealer.agencyName,
                      areaSlug: area.slug,
                      source: 'dealer_card_primary',
                    })
                  }
                  aria-label={`Open ${dealer.agencyName} on Google Maps`}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0b1f3a] px-4 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#132c4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f3a] focus-visible:ring-offset-2 sm:min-h-[38px] ${
                    !dealer.website ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Directions</span>
                </a>

                {dealer.website && (
                  <a
                    href={dealer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackLeadClick({
                        action: 'open_website',
                        dealerId: dealer.id,
                        dealerName: dealer.agencyName,
                        areaSlug: area.slug,
                        source: 'dealer_card_button',
                      })
                    }
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-4 text-[14px] font-semibold text-[#1d4ed8] transition-colors hover:bg-[#dbeafe] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2 sm:min-h-[38px]"
                  >
                    <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Website</span>
                  </a>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            {dealer.phoneDisplay ? (
              <button
                type="button"
                onClick={() =>
                  handleCopy('phone', dealer.phoneDisplay as string, 'copy_phone')
                }
                aria-label={`Copy phone number for ${dealer.agencyName}`}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3.5 text-[13px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/50 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] sm:min-h-[38px]"
              >
                {copiedKey === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                    <span className="text-[#059669]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleCopy('address', dealer.address, 'copy_address')
                }
                aria-label={`Copy office address for ${dealer.agencyName}`}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3.5 text-[13px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/50 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] sm:min-h-[38px]"
              >
                {copiedKey === 'address' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                    <span className="text-[#059669]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleExpandClick}
              aria-expanded={isExpanded}
              aria-controls={panelId}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] sm:min-h-[38px] ${
                isExpanded
                  ? 'border-[#0b1f3a] bg-[#0b1f3a] text-white'
                  : 'border-[#cbd5e1] bg-white text-[#0b1f3a] hover:border-[#0b1f3a] hover:bg-[#f8fafc]'
              }`}
            >
              <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  isExpanded ? 'rotate-180 text-[#fbbf24]' : 'text-[#64748b]'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Screen-reader live announcement for copy actions */}
        <span className="sr-only" aria-live="polite">
          {copiedKey === 'phone'
            ? `Phone number copied for ${dealer.agencyName}.`
            : copiedKey === 'address'
              ? `Office address copied for ${dealer.agencyName}.`
              : copiedKey === 'full'
                ? `Full contact details copied for ${dealer.agencyName}.`
                : ''}
        </span>
      </div>

      {/* On-Demand Expandable Details Drawer */}
      {isExpanded && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headingId}
          className="panel-reveal border-t border-[#e2e8f0] bg-[#f4f6fa] px-4 py-5 sm:px-5"
        >
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Full Address */}
            <div className="min-w-0 rounded-xl border border-[#e2e8f0] bg-white p-4 sm:col-span-2">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8]">
                Office Address
              </dt>
              <dd className="mt-1.5 flex flex-col gap-2 text-[14px] text-[#0f172a] sm:flex-row sm:items-start sm:justify-between">
                <span className="break-words">{dealer.address}</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('address', dealer.address, 'copy_address')
                  }
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 text-[12px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/40 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                >
                  {copiedKey === 'address' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      <span className="text-[#059669]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </dd>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                Sector / Locality
              </dt>
              <dd className="mt-1 text-[14px] font-semibold text-[#0b1f3a]">
                {dealer.sectorOrLocality}
              </dd>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                Phone Number
              </dt>
              <dd className="mt-1 text-[14px] text-[#0b1f3a]">
                {dealer.phoneDisplay ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold tabular-nums">
                      {dealer.phoneDisplay}
                    </span>
                    <span className="rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
                      {dealer.isMobile ? 'Mobile / WhatsApp' : 'Landline only'}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#64748b]">Not listed on Google Maps</span>
                )}
              </dd>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                Google Rating
              </dt>
              <dd className="mt-1 text-[14px] text-[#0b1f3a]">
                {dealer.rating !== null ? (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Star
                      className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]"
                      aria-hidden="true"
                    />
                    <span className="font-bold">{dealer.rating.toFixed(1)}</span>
                    <span className="text-[#64748b]">
                      from {formatNumber(dealer.reviewCount ?? 0)}{' '}
                      {dealer.reviewCount === 1 ? 'review' : 'reviews'}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#64748b]">No Google reviews yet</span>
                )}
              </dd>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                Website
              </dt>
              <dd className="mt-1 text-[14px]">
                {dealer.website && websiteLabel ? (
                  <a
                    href={dealer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackLeadClick({
                        action: 'open_website',
                        dealerId: dealer.id,
                        dealerName: dealer.agencyName,
                        areaSlug: area.slug,
                        source: 'dealer_card_details',
                        label: dealer.websiteType,
                      })
                    }
                    className="inline-flex max-w-full items-center gap-1 font-semibold text-[#1d4ed8] hover:text-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  >
                    <span className="truncate">{websiteLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="ml-1 shrink-0 rounded-md bg-[#eff6ff] px-1.5 py-0.5 text-[11px] font-medium text-[#1e40af]">
                      {dealer.hasDedicatedWebsite ? 'Domain' : 'Social / Free'}
                    </span>
                  </a>
                ) : (
                  <span className="text-[#64748b]">No website listed</span>
                )}
              </dd>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 sm:col-span-2">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                Maps &amp; Live Office Hours
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-3 text-[13px] text-[#475569]">
                <a
                  href={dealer.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackLeadClick({
                      action: 'open_maps',
                      dealerId: dealer.id,
                      dealerName: dealer.agencyName,
                      areaSlug: area.slug,
                      source: 'dealer_card_details',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1f3a] px-3.5 py-2 font-semibold text-white transition-colors hover:bg-[#132c4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                  <span>Open on Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <span>Check live hours &amp; photos on Maps · Snapshot {SITE_CONFIG.datasetUpdatedLabel}</span>
              </dd>
            </div>
          </dl>

          {/* Quick WhatsApp Prompts + Copy Full Contact */}
          <div className="mt-4 flex flex-col gap-3 border-t border-[#e2e8f0] pt-4 sm:flex-row sm:items-center sm:justify-between">
            {dealer.isMobile && dealer.whatsapp ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-semibold text-[#475569]">
                  Quick WhatsApp:
                </span>
                {QUICK_INQUIRIES.map((promptItem) => {
                  const promptUrl = buildWhatsAppUrl(
                    dealer.whatsapp as string,
                    `Hi ${dealer.agencyName}, ${promptItem.text(area.name)}`
                  );
                  return (
                    <a
                      key={promptItem.key}
                      href={promptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackLeadClick({
                          action: 'whatsapp',
                          dealerId: dealer.id,
                          dealerName: dealer.agencyName,
                          areaSlug: area.slug,
                          source: 'dealer_card_quick_prompt',
                          label: promptItem.key,
                        })
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 text-[12px] font-semibold text-[#047857] transition-colors hover:bg-[#d1fae5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {promptItem.label} in {area.name}
                      </span>
                    </a>
                  );
                })}
              </div>
            ) : (
              <p className="text-[12px] text-[#64748b]">
                Listing ID: <span className="font-mono font-semibold text-[#0b1f3a]">{dealer.id}</span>
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                handleCopy('full', fullContactSnippet, 'copy_contact')
              }
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/50 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] sm:self-auto"
            >
              {copiedKey === 'full' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                  <span className="text-[#059669]">Snippet Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                  <span>Copy Full Contact</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
