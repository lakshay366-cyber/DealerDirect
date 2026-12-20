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

const QUICK_INQUIRIES: Array<{ key: string; label: string; text: (areaName: string) => string }> = [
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
      className={`dealer-card-item rounded-[12px] border bg-white transition-[border-color,box-shadow] duration-150 ${
        isExpanded
          ? 'border-[#171717]/35 shadow-[0px_2px_2px_rgba(0,0,0,0.04),0px_8px_16px_-4px_rgba(0,0,0,0.06)]'
          : 'border-[#ebebeb] hover:border-[#c8c8c8] hover:shadow-[0px_1px_1px_rgba(0,0,0,0.04)]'
      }`}
    >
      {/* Top Always-Visible Summary */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start lg:justify-between">
          {/* Identity & Location */}
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <div
              aria-hidden="true"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border font-mono text-[13px] font-medium ${
                isTopReviewed
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#ebebeb] bg-[#fafafa] text-[#171717]'
              }`}
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              {/* Name & Accurate Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id={headingId}
                  className="break-words text-[16px] font-semibold leading-snug tracking-[-0.02em] text-[#171717] sm:text-[18px]"
                >
                  {dealer.agencyName}
                </h3>

                {isTopReviewed && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-white">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    <span>Top Rated</span>
                  </span>
                )}

                {dealer.hasPhone && !dealer.isMobile && (
                  <span className="inline-flex items-center rounded-full border border-[#ebebeb] bg-[#fafafa] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#4d4d4d]">
                    Landline
                  </span>
                )}
              </div>

              {/* Meta Row: Sector & Real Google Rating */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#4d4d4d]">
                <span className="inline-flex min-w-0 items-center gap-1 font-medium text-[#171717]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#666666]" aria-hidden="true" />
                  <span className="truncate">{dealer.sectorGroup}</span>
                </span>

                <span aria-hidden="true" className="text-[#d4d4d4]">
                  ·
                </span>

                {dealer.rating !== null ? (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-[#f5a623] text-[#f5a623]"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[#171717]">
                      {dealer.rating.toFixed(1)}
                    </span>
                    {dealer.reviewCount !== null && (
                      <span className="text-[#666666]">
                        ({formatNumber(dealer.reviewCount)}{' '}
                        {dealer.reviewCount === 1 ? 'review' : 'reviews'})
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-[#666666]">No reviews yet</span>
                )}
              </div>

              {/* Compact Address Preview */}
              <p className="mt-2 line-clamp-1 text-[13px] text-[#666666]">
                {dealer.address}
              </p>
            </div>
          </div>

          {/* Right Contact Summary (Desktop) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f2f2f2] pt-3 lg:shrink-0 lg:flex-col lg:items-end lg:justify-start lg:border-t-0 lg:pt-0 lg:text-right">
            {dealer.phoneDisplay ? (
              <span className="font-mono text-[14px] font-medium tabular-nums text-[#171717]">
                {dealer.phoneDisplay}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[13px] text-[#666666]">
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
                className="inline-flex max-w-[200px] items-center gap-1 rounded-[4px] text-[12px] font-medium text-[#0070f3] transition-colors hover:text-[#0761d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{websiteLabel}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Action Row: Large Touch Targets on Mobile */}
        <div className="mt-4 flex flex-col gap-2 border-t border-[#f2f2f2] pt-4 sm:flex-row sm:items-center sm:justify-between">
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
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#171717] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:min-h-[38px] ${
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
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] border border-[#d4d4d4] bg-white px-4 text-[14px] font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:min-h-[38px]"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0 text-[#16a34a]"
                      aria-hidden="true"
                    />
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
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#171717] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:min-h-[38px] ${
                    !dealer.website ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Maps</span>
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
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[6px] border border-[#d4d4d4] bg-white px-4 text-[14px] font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:min-h-[38px]"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-[#0070f3]" aria-hidden="true" />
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[6px] border border-[#ebebeb] bg-white px-3.5 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:min-h-[38px]"
              >
                {copiedKey === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0070f3]" aria-hidden="true" />
                    <span className="text-[#0070f3]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[6px] border border-[#ebebeb] bg-white px-3.5 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:min-h-[38px]"
              >
                {copiedKey === 'address' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0070f3]" aria-hidden="true" />
                    <span className="text-[#0070f3]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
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
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:min-h-[38px] ${
                isExpanded
                  ? 'border-[#171717] bg-[#fafafa] text-[#171717]'
                  : 'border-[#ebebeb] bg-white text-[#171717] hover:border-[#d4d4d4] hover:bg-[#fafafa]'
              }`}
            >
              <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
              <ChevronDown
                className={`h-4 w-4 text-[#666666] transition-transform duration-150 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Screen-reader announcement for copy feedback */}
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

      {/* Expandable Details Drawer (mounted on expand for lean HTML/DOM; full address & Maps URL remain in summary/JSON-LD) */}
      {isExpanded && (
      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        className="panel-reveal rounded-b-[12px] border-t border-[#ebebeb] bg-[#fafafa] px-4 py-5 sm:px-5"
      >
        <dl className="grid grid-cols-1 gap-4 rounded-[10px] border border-[#ebebeb] bg-white p-4 sm:grid-cols-2">
          {/* Full Address */}
          <div className="min-w-0 sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              Office Address
            </dt>
            <dd className="mt-1 flex flex-col gap-2 text-[14px] text-[#171717] sm:flex-row sm:items-start sm:justify-between">
              <span className="break-words">{dealer.address}</span>
              <button
                type="button"
                onClick={() =>
                  handleCopy('address', dealer.address, 'copy_address')
                }
                className="inline-flex h-7 shrink-0 items-center gap-1 self-start rounded-[6px] border border-[#ebebeb] bg-[#fafafa] px-2.5 text-[12px] font-medium text-[#171717] transition-colors hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                {copiedKey === 'address' ? (
                  <>
                    <Check className="h-3 w-3 text-[#0070f3]" aria-hidden="true" />
                    <span className="text-[#0070f3]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#666666]" aria-hidden="true" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </dd>
          </div>

          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              Sector / Locality
            </dt>
            <dd className="mt-1 text-[14px] text-[#171717]">
              {dealer.sectorOrLocality}
            </dd>
          </div>

          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              Phone Number
            </dt>
            <dd className="mt-1 text-[14px] text-[#171717]">
              {dealer.phoneDisplay ? (
                <span className="inline-flex flex-wrap items-center gap-2">
                  <span className="font-mono tabular-nums">{dealer.phoneDisplay}</span>
                  <span className="text-[12px] text-[#666666]">
                    {dealer.isMobile ? 'Mobile / WhatsApp' : 'Landline only'}
                  </span>
                </span>
              ) : (
                <span className="text-[#666666]">
                  Not listed on Google Maps
                </span>
              )}
            </dd>
          </div>

          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              Google Rating
            </dt>
            <dd className="mt-1 text-[14px] text-[#171717]">
              {dealer.rating !== null ? (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Star
                    className="h-4 w-4 fill-[#f5a623] text-[#f5a623]"
                    aria-hidden="true"
                  />
                  <span className="font-semibold">{dealer.rating.toFixed(1)}</span>
                  <span className="text-[#666666]">
                    from {formatNumber(dealer.reviewCount ?? 0)}{' '}
                    {dealer.reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                </span>
              ) : (
                <span className="text-[#666666]">No Google reviews yet</span>
              )}
            </dd>
          </div>

          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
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
                  className="inline-flex max-w-full items-center gap-1 font-medium text-[#0070f3] hover:text-[#0761d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
                >
                  <span className="truncate">{websiteLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="ml-1 shrink-0 rounded-[4px] bg-[#f2f2f2] px-1.5 py-0.5 text-[11px] font-normal text-[#4d4d4d]">
                    {dealer.hasDedicatedWebsite ? 'Domain' : 'Social / Free'}
                  </span>
                </a>
              ) : (
                <span className="text-[#666666]">No website listed</span>
              )}
            </dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              Maps &amp; Office Hours
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-3 text-[13px] text-[#4d4d4d]">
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
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#ebebeb] bg-[#fafafa] px-3 py-1.5 font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open on Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
              </a>
              <span>Check live hours &amp; photos on Maps · Snapshot {SITE_CONFIG.datasetUpdatedLabel}</span>
            </dd>
          </div>
        </dl>

        {/* Quick WhatsApp Prompts + Copy Full Contact */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#ebebeb] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {dealer.isMobile && dealer.whatsapp ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-medium text-[#666666]">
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
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#ebebeb] bg-white px-3 text-[12px] font-medium text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
                  >
                    <MessageCircle
                      className="h-3.5 w-3.5 text-[#16a34a]"
                      aria-hidden="true"
                    />
                    <span>{promptItem.label} in {area.name}</span>
                  </a>
                );
              })}
            </div>
          ) : (
            <p className="text-[12px] text-[#666666]">
              Listing ID: <span className="font-mono">{dealer.id}</span>
            </p>
          )}

          <button
            type="button"
            onClick={() =>
              handleCopy('full', fullContactSnippet, 'copy_contact')
            }
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 self-start rounded-[6px] border border-[#ebebeb] bg-white px-3 text-[12px] font-medium text-[#171717] transition-colors hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:self-auto"
          >
            {copiedKey === 'full' ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0070f3]" aria-hidden="true" />
                <span className="text-[#0070f3]">Snippet Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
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
