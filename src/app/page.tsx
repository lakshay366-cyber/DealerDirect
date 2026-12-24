import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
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
import { AREAS, getAreaRegions } from '@/data/areas';
import {
  getAreaSectors,
  getAreaSummaries,
  getDealersByArea,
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

const TRUST_PILLARS = [
  {
    icon: Phone,
    bg: 'bg-[#eff6ff]',
    color: 'text-[#1d4ed8]',
    title: 'Direct Call & WhatsApp',
    sub: 'Reach offices instantly',
  },
  {
    icon: Star,
    bg: 'bg-[#fffbeb]',
    color: 'text-[#d97706]',
    title: 'Google Ratings Live',
    sub: 'Sorted by review volume',
  },
  {
    icon: Navigation,
    bg: 'bg-[#ecfdf5]',
    color: 'text-[#059669]',
    title: 'Pinpoint Maps Links',
    sub: 'Directions & real hours',
  },
  {
    icon: ShieldCheck,
    bg: 'bg-[#eef2f8]',
    color: 'text-[#0b1f3a]',
    title: 'Zero Buyer Fees',
    sub: 'No login or forms',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    index: '01',
    accent: 'bg-[#1d4ed8]',
    softBg: 'bg-[#eff6ff]',
    iconColor: 'text-[#1d4ed8]',
    icon: MapPin,
    title: 'Choose your locality or sector',
    description:
      'Open Rohini, Dwarka, Noida, or Gurugram—or jump directly into your target sector—to view active offices on one fast static page.',
  },
  {
    index: '02',
    accent: 'bg-[#d97706]',
    softBg: 'bg-[#fffbeb]',
    iconColor: 'text-[#d97706]',
    icon: Layers,
    title: 'Compare ratings & availability',
    description:
      'Filter by direct phone numbers, 4.5+ ratings, or website presence. Expand any card inline for address and Maps access.',
  },
  {
    index: '03',
    accent: 'bg-[#059669]',
    softBg: 'bg-[#ecfdf5]',
    iconColor: 'text-[#059669]',
    icon: Phone,
    title: 'Call, WhatsApp, or visit directly',
    description:
      'Contact multiple shortlisted dealers straight from the directory—blue Call button, green WhatsApp chat, or one-tap Maps.',
  },
];

export default function HomePage() {
  const summaries = getAreaSummaries();
  const regions = getAreaRegions();
  const totalDealers = getTotalDealerCount();
  const totalWithPhone = getTotalWithPhoneCount();
  const totalTopRated = getTotalTopRatedCount();
  const totalReviews = getTotalReviewCount();
  const directoryStandards = [
    {
      icon: Phone,
      bar: 'bg-[#1d4ed8]',
      badge: 'bg-[#eff6ff] text-[#1d4ed8]',
      title: 'Direct contact numbers',
      description: `${formatNumber(totalWithPhone)} of ${formatNumber(totalDealers)} listings include phone numbers; mobile lines open WhatsApp directly with pre-filled messages.`,
    },
    {
      icon: Star,
      bar: 'bg-[#d97706]',
      badge: 'bg-[#fffbeb] text-[#d97706]',
      title: 'Ratings & review volume',
      description: 'Real Google star ratings paired with review counts so trusted, active offices stand out at a glance.',
    },
    {
      icon: Navigation,
      bar: 'bg-[#059669]',
      badge: 'bg-[#ecfdf5] text-[#059669]',
      title: 'Verified Maps pins',
      description: 'Clean Place ID links take you straight to directions, office photos, and live opening hours on Google Maps.',
    },
    {
      icon: Globe,
      bar: 'bg-[#0b1f3a]',
      badge: 'bg-[#eef2f8] text-[#0b1f3a]',
      title: 'Online presence tags',
      description: 'Know instantly whether an agency operates a dedicated website, social profile, or offline desk.',
    },
  ];

  const onboardingUrl = buildAgencyOnboardingUrl();

  const sectorHighlights = AREAS.map((area) => {
    const topSectors = getAreaSectors(getDealersByArea(area.slug))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    return { area, topSectors };
  });

  return (
    <div className="w-full">
      {/* Flagship Full-Bleed Twilight Skyline Hero */}
      <section className="relative overflow-hidden bg-[#0b1f3a] text-white">
        <Image
          src="/images/hero-skyline.svg"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="pointer-events-none object-cover object-bottom"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071529]/95 via-[#0b1f3a]/82 to-[#0b1f3a]/52"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b1f3a]/70 to-transparent"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Brand Pitch & Quick-Jump Control */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#fde68a] backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#fbbf24]"
                />
                Delhi NCR Property Directory · Updated {SITE_CONFIG.datasetUpdatedLabel}
              </p>

              <h1 className="mt-5 font-display text-[36px] font-extrabold leading-[1.06] tracking-[-0.035em] text-white text-balance sm:text-[50px] sm:leading-[1.04]">
                Delhi NCR’s Direct Directory of{' '}
                <span className="text-[#fbbf24]">Local Property Dealers</span>
              </h1>

              <p className="mt-4 max-w-2xl text-[16px] leading-[1.6] text-slate-200 sm:text-[18px]">
                Skip scattered search tabs and middlemen. Compare {formatNumber(totalDealers)} active real-estate agencies across Rohini, Dwarka, Noida, and Gurugram—call, WhatsApp, or open Google Maps straight from one page.
              </p>

              {/* Floating White Quick-Launch Bar (2×2 grid for all 4 NCR hubs) */}
              <div className="mt-7 rounded-2xl border border-white/15 bg-white p-2.5 shadow-[0px_18px_40px_-14px_rgba(0,0,0,0.45)] sm:p-3">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    {summaries.map(({ area, dealerCount }) => (
                      <Link
                        key={area.slug}
                        href={`/${area.slug}`}
                        className="group flex h-11 items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 text-[#0b1f3a] transition-colors hover:border-[#1d4ed8] hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                          <span className="truncate text-[14px] font-bold">
                            {area.name}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#1d4ed8] shadow-xs">
                          {dealerCount}
                        </span>
                      </Link>
                    ))}
                  </div>

                  <a
                    href="#localities"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-5 text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
                  >
                    <span>Browse All</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Secondary Hero Link */}
              <div className="mt-5 flex flex-wrap items-center gap-4 text-[14px]">
                <a
                  href={onboardingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#6ee7b7] transition-colors hover:text-[#a7f3d0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Own a property office? List your agency on WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right: Commercial Market Snapshot KPI Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/95 p-5 text-[#0f172a] shadow-[0px_24px_48px_-16px_rgba(0,0,0,0.5)] backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-4">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#1d4ed8]">
                      Live Directory Snapshot
                    </p>
                    <h2 className="mt-1 font-display text-[19px] font-bold tracking-[-0.02em] text-[#0b1f3a]">
                      Delhi NCR Coverage ({AREAS.length} Hubs)
                    </h2>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a] text-[#fbbf24]">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#1e40af]">
                      Active Agencies
                    </dt>
                    <dd className="mt-1.5 font-display text-[28px] font-extrabold leading-none tabular-nums text-[#0b1f3a]">
                      {formatNumber(totalDealers)}
                    </dd>
                    <p className="mt-1.5 text-[11px] font-medium text-[#1e40af]">
                      Closed offices excluded
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#047857]">
                      Direct Phones
                    </dt>
                    <dd className="mt-1.5 font-display text-[28px] font-extrabold leading-none tabular-nums text-[#0b1f3a]">
                      {formatNumber(totalWithPhone)}
                    </dd>
                    <p className="mt-1.5 text-[11px] font-medium text-[#047857]">
                      Call &amp; WhatsApp ready
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#b45309]">
                      Rated 4.5+ Stars
                    </dt>
                    <dd className="mt-1.5 font-display text-[28px] font-extrabold leading-none tabular-nums text-[#0b1f3a]">
                      {formatNumber(totalTopRated)}
                    </dd>
                    <p className="mt-1.5 text-[11px] font-medium text-[#b45309]">
                      Top-rated local desks
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-4">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#334155]">
                      Google Reviews
                    </dt>
                    <dd className="mt-1.5 font-display text-[28px] font-extrabold leading-none tabular-nums text-[#0b1f3a]">
                      {formatNumber(totalReviews)}
                    </dd>
                    <p className="mt-1.5 text-[11px] font-medium text-[#475569]">
                      Across all {AREAS.length} localities
                    </p>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#0b1f3a] px-4 py-3 text-[12px] text-slate-200">
                  <span className="font-medium">No signup · Free for buyers</span>
                  <span className="font-mono text-[11px] font-semibold text-[#fbbf24]">
                    {SITE_CONFIG.datasetUpdatedLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crisp White Trust Strip */}
      <section aria-label="Platform highlights" className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${pillar.bg} ${pillar.color}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#0b1f3a] sm:text-[14px]">
                      {pillar.title}
                    </p>
                    <p className="truncate text-[12px] text-[#64748b]">
                      {pillar.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Localities Showcase */}
      <section
        id="localities"
        aria-labelledby="localities-heading"
        className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8]">
              <span aria-hidden="true" className="h-1.5 w-4 rounded-full bg-[#1d4ed8]" />
              Featured Localities
            </p>
            <h2
              id="localities-heading"
              className="mt-2 font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#0b1f3a] text-balance sm:text-[36px]"
            >
              Choose your Delhi NCR locality
            </h2>
          </div>
          <p className="max-w-sm text-[14px] text-[#475569]">
            Sourced from {SITE_CONFIG.datasetLabel} ({SITE_CONFIG.datasetUpdatedLabel}). Filter by sector, phone, or rating on the next screen.
          </p>
        </div>

        <AreaSearch summaries={summaries} regions={regions} />
      </section>

      {/* Popular Sectors Quick-Launch Band */}
      <section
        id="sectors"
        aria-labelledby="sectors-heading"
        className="border-y border-[#e2e8f0] bg-white"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#d97706]">
                <span aria-hidden="true" className="h-1.5 w-4 rounded-full bg-[#d97706]" />
                Quick Sector Access
              </p>
              <h2
                id="sectors-heading"
                className="mt-2 font-display text-[26px] font-extrabold tracking-[-0.03em] text-[#0b1f3a] sm:text-[32px]"
              >
                Jump straight to your sector
              </h2>
            </div>
            <p className="text-[14px] text-[#475569]">
              Top sectors ranked by active listed property offices.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {sectorHighlights.map(({ area, topSectors }) => {
              const accentMap: Record<string, { dot: string; icon: string }> = {
                rohini: { dot: 'bg-[#1d4ed8]', icon: 'text-[#1d4ed8]' },
                dwarka: { dot: 'bg-[#059669]', icon: 'text-[#059669]' },
                noida: { dot: 'bg-[#d97706]', icon: 'text-[#d97706]' },
                gurugram: { dot: 'bg-[#4338ca]', icon: 'text-[#4338ca]' },
              };
              const accent = accentMap[area.slug] ?? {
                dot: 'bg-[#0b1f3a]',
                icon: 'text-[#1d4ed8]',
              };
              return (
                <div
                  key={area.slug}
                  className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-3 w-3 rounded-full ${accent.dot}`}
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-[20px] font-bold tracking-[-0.02em] text-[#0b1f3a]">
                        {area.name} Top Sectors
                      </h3>
                    </div>
                    <Link
                      href={`/${area.slug}`}
                      className="inline-flex items-center gap-1 rounded text-[13px] font-semibold text-[#1d4ed8] hover:text-[#1e40af]"
                    >
                      <span>View all</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {topSectors.map((sector) => (
                      <Link
                        key={sector.name}
                        href={`/${area.slug}?sector=${encodeURIComponent(sector.name)}`}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 transition-colors hover:border-[#1d4ed8] hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <MapPin
                            className={`h-3.5 w-3.5 shrink-0 ${accent.icon}`}
                            aria-hidden="true"
                          />
                          <span className="truncate text-[14px] font-semibold text-[#0b1f3a]">
                            {sector.name}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#334155] group-hover:bg-[#1d4ed8] group-hover:text-white">
                          {sector.count}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Band (Soft Slate-Blue Contrast) */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="bg-[#eef2f8]"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8] shadow-xs">
              How It Works
            </p>
            <h2
              id="how-heading"
              className="mt-3 font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#0b1f3a] text-balance sm:text-[36px]"
            >
              Contact shortlisted dealers in three quick steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.index}
                  className="relative flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-[0px_1px_2px_rgba(11,31,58,0.04),0px_8px_20px_-10px_rgba(11,31,58,0.1)]"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 ${step.accent}`} aria-hidden="true" />
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${step.softBg} ${step.iconColor}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-[28px] font-extrabold text-[#cbd5e1]">
                      {step.index}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[19px] font-bold tracking-[-0.02em] text-[#0b1f3a]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#475569]">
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
        className="border-t border-[#e2e8f0] bg-white"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#059669]">
                <span aria-hidden="true" className="h-1.5 w-4 rounded-full bg-[#059669]" />
                Directory Standards
              </p>
              <h2
                id="standards-heading"
                className="mt-2 font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#0b1f3a] text-balance sm:text-[34px]"
              >
                Verified business details, built for speed
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3.5 py-1.5 text-[13px] font-semibold text-[#047857]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Single-page cards, zero spam redirects</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {directoryStandards.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="relative overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 transition-shadow hover:shadow-[0px_8px_24px_-12px_rgba(11,31,58,0.12)]"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 ${item.bar}`} aria-hidden="true" />
                  <span
                    className={`mt-1 inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.badge}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-[16px] font-bold tracking-[-0.015em] text-[#0b1f3a]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.6] text-[#475569]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Enterprise Agency Onboarding Band */}
      <section className="border-t border-[#e2e8f0] bg-[#f4f6fa] py-14 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="navy-blueprint overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3a] via-[#102b52] to-[#1e3a8a] p-6 shadow-[0px_20px_50px_-20px_rgba(11,31,58,0.45)] sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/40 bg-[#059669]/20 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6ee7b7]">
                  Partner With {SITE_CONFIG.brandName}
                </p>
                <h2 className="mt-4 font-display text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white text-balance sm:text-[40px]">
                  Put your property agency in front of active local buyers.
                </h2>
                <p className="mt-4 text-[15px] leading-[1.65] text-slate-200 sm:text-[16px]">
                  Missing a phone number, website, or entire office listing in Rohini, Dwarka, Noida, or Gurugram? Message our onboarding desk on WhatsApp to add or update your agency card.
                </p>

                <ul className="mt-6 space-y-2.5 text-[14px] text-slate-100">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#34d399]" aria-hidden="true" />
                    <span>Direct Call &amp; WhatsApp leads straight to your phone</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#34d399]" aria-hidden="true" />
                    <span>Zero commission split or per-lead bidding wars</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#34d399]" aria-hidden="true" />
                    <span>Featured in sector-level searches across your locality</span>
                  </li>
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={onboardingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 text-[15px] font-bold text-white shadow-lg transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1f3a]"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <span>List Your Agency on WhatsApp</span>
                  </a>
                  <Link
                    href="#localities"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"
                  >
                    <span>Explore Localities</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <Image
                  src="/images/partner-office.svg"
                  alt="Preview of an agency listing card with direct Call and WhatsApp buttons and sector reach metrics"
                  width={800}
                  height={600}
                  unoptimized
                  className="h-auto w-full rounded-2xl border border-white/15 shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
