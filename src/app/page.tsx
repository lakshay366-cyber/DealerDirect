import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Globe,
  Layers,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { AreaSearch } from '@/components/AreaSearch';
import { getAreaRegions } from '@/data/areas';
import {
  getAreaSummaries,
  getTotalDealerCount,
  getTotalReviewCount,
  getTotalTopRatedCount,
  getTotalWithPhoneCount,
} from '@/data/dealers';
import {
  buildAgencyOnboardingUrl,
  formatNumber,
  SITE_CONFIG,
} from '@/lib/config';

const HOW_IT_WORKS_STEPS = [
  {
    index: '01',
    icon: MapPin,
    title: 'Choose Rohini or Dwarka',
    description:
      'Open either locality page to immediately view every listed local office—pre-rendered statically with zero database lag.',
  },
  {
    index: '02',
    icon: Layers,
    title: 'Filter by sector & rating',
    description:
      'Narrow down by exact sector, direct phone availability, 4.5+ ratings, or website presence. Expand any card inline for full details.',
  },
  {
    index: '03',
    icon: Phone,
    title: 'Call, WhatsApp, or navigate',
    description:
      'Contact multiple dealers right from one page using Call, WhatsApp (for mobile numbers), Copy, or direct Google Maps links.',
  },
];

const DIRECTORY_STANDARDS = [
  {
    icon: Phone,
    title: 'Direct contact numbers',
    description: '214 of 236 listings include verified phone numbers; mobile lines open WhatsApp directly.',
  },
  {
    icon: Star,
    title: 'Ratings & review counts',
    description: 'Compare real Google ratings alongside review volume so established offices stand out immediately.',
  },
  {
    icon: Navigation,
    title: 'Exact Google Maps links',
    description: 'One tap opens the exact business listing on Maps to check directions, photos, and live hours.',
  },
  {
    icon: Globe,
    title: 'Website visibility',
    description: 'See whether an agency runs a dedicated domain, social profile, or offline-only desk.',
  },
];

export default function HomePage() {
  const summaries = getAreaSummaries();
  const regions = getAreaRegions();
  const totalDealers = getTotalDealerCount();
  const totalWithPhone = getTotalWithPhoneCount();
  const totalTopRated = getTotalTopRatedCount();
  const totalReviews = getTotalReviewCount();
  const onboardingUrl = buildAgencyOnboardingUrl();

  return (
    <div className="w-full">
      {/* Hero Band with subtle Geist mesh gradient strictly confined here */}
      <section className="relative overflow-hidden border-b border-[#ebebeb] bg-[#fafafa]">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="hero-mesh pointer-events-none absolute inset-0"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pb-10 pt-10 sm:px-6 sm:pb-12 sm:pt-14">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#ebebeb] bg-white/85 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#4d4d4d] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#0070f3]"
              />
              Rohini &amp; Dwarka · {SITE_CONFIG.datasetUpdatedLabel}
            </p>

            <h1 className="mt-5 text-[36px] font-semibold leading-[1.06] tracking-[-0.045em] text-[#171717] text-balance sm:text-[48px] sm:leading-[1.02] sm:tracking-[-0.05em]">
              Direct directory of local property dealers.
            </h1>

            <p className="mt-4 max-w-2xl text-[16px] leading-[1.55] text-[#4d4d4d] sm:text-[17px]">
              Browse {formatNumber(totalDealers)} real property dealers across Rohini and Dwarka. Filter by sector, check Google ratings, and call, WhatsApp, or open Maps from a single page.
            </p>

            {/* Marketing Pill CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#localities"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa] sm:w-auto"
              >
                <span>Browse Localities</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={onboardingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#ebebeb] bg-white px-5 text-[15px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-[#fcfcfc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa] sm:w-auto"
              >
                <span>List Your Agency</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Real Dataset Summary Strip */}
          <dl className="mt-8 grid grid-cols-2 divide-y divide-[#ebebeb] overflow-hidden rounded-[12px] border border-[#ebebeb] bg-white/90 backdrop-blur-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-3.5 sm:px-5">
              <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                Total Dealers
              </dt>
              <dd className="mt-1 text-[20px] font-semibold tracking-[-0.025em] tabular-nums text-[#171717]">
                {formatNumber(totalDealers)}
              </dd>
            </div>
            <div className="border-l border-[#ebebeb] px-4 py-3.5 sm:border-l-0 sm:px-5">
              <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                With Direct Phone
              </dt>
              <dd className="mt-1 text-[20px] font-semibold tracking-[-0.025em] tabular-nums text-[#171717]">
                {formatNumber(totalWithPhone)}
              </dd>
            </div>
            <div className="px-4 py-3.5 sm:px-5">
              <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                Rated 4.5+
              </dt>
              <dd className="mt-1 text-[20px] font-semibold tracking-[-0.025em] tabular-nums text-[#171717]">
                {formatNumber(totalTopRated)}
              </dd>
            </div>
            <div className="border-l border-[#ebebeb] px-4 py-3.5 sm:border-l-0 sm:px-5">
              <dt className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                Google Reviews
              </dt>
              <dd className="mt-1 text-[20px] font-semibold tracking-[-0.025em] tabular-nums text-[#171717]">
                {formatNumber(totalReviews)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Primary Utility Band: Instant Area Search + Locality Grid */}
      <section
        id="localities"
        aria-labelledby="localities-heading"
        className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
              01 / Select a Locality
            </p>
            <h2
              id="localities-heading"
              className="mt-1.5 text-[28px] font-semibold leading-[1.18] tracking-[-0.035em] text-[#171717] text-balance sm:text-[32px]"
            >
              Active locality directories
            </h2>
          </div>
          <p className="max-w-sm text-[14px] text-[#4d4d4d]">
            Sourced from {SITE_CONFIG.datasetLabel} ({SITE_CONFIG.datasetUpdatedLabel}). Closed listings excluded.
          </p>
        </div>

        <AreaSearch summaries={summaries} regions={regions} />
      </section>

      {/* How It Works Band */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="border-t border-[#ebebeb] bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
              02 / How It Works
            </p>
            <h2
              id="how-heading"
              className="mt-1.5 text-[28px] font-semibold leading-[1.18] tracking-[-0.035em] text-[#171717] text-balance sm:text-[32px]"
            >
              Contact multiple local dealers in seconds
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.index}
                  className="flex flex-col rounded-[12px] border border-[#ebebeb] bg-[#fafafa] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#ebebeb] bg-white text-[#171717]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[12px] font-medium text-[#666666]">
                      {step.index}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#171717]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#4d4d4d]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Standards Band */}
      <section
        aria-labelledby="standards-heading"
        className="border-t border-[#ebebeb] bg-[#fafafa]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
                03 / What You See
              </p>
              <h2
                id="standards-heading"
                className="mt-1.5 text-[28px] font-semibold leading-[1.18] tracking-[-0.035em] text-[#171717] text-balance sm:text-[32px]"
              >
                Real business data, no fluff
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[13px] text-[#4d4d4d]">
              <ShieldCheck className="h-4 w-4 text-[#0070f3]" aria-hidden="true" />
              <span>Single-page expandable cards, zero spam redirects</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTORY_STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[12px] border border-[#ebebeb] bg-white p-5"
                >
                  <Icon
                    className="h-4 w-4 text-[#171717]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3.5 text-[15px] font-semibold tracking-[-0.015em] text-[#171717]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#4d4d4d]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Band */}
      <section className="border-t border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
            For Property Agencies
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-[30px] font-semibold leading-[1.12] tracking-[-0.04em] text-[#171717] text-balance sm:text-[42px]">
            Update or add your agency listing.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-[1.6] text-[#4d4d4d]">
            Missing your phone number, website, or office details in Rohini or Dwarka? Message{' '}
            <span translate="no">{SITE_CONFIG.brandName}</span> on WhatsApp to update your listing.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={onboardingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>List Your Agency on WhatsApp</span>
            </a>
            <Link
              href="#localities"
              className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#ebebeb] bg-white px-6 text-[15px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:w-auto"
            >
              Explore Localities
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
