import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Globe,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  TrainFront,
} from 'lucide-react';
import { DealerDirectory } from '@/components/DealerDirectory';
import { AREAS, getAllAreaSlugs, getAreaBySlug } from '@/data/areas';
import {
  getAreaSectors,
  getAreaSummaries,
  getDealersByArea,
} from '@/data/dealers';
import {
  buildAgencyOnboardingUrl,
  formatNumber,
  SITE_CONFIG,
} from '@/lib/config';

export const dynamicParams = false;

interface AreaPageProps {
  params: Promise<{ area: string }>;
}

export async function generateStaticParams() {
  return getAllAreaSlugs().map((area) => ({ area }));
}

export async function generateMetadata({
  params,
}: AreaPageProps): Promise<Metadata> {
  const { area: slug } = await params;
  const area = getAreaBySlug(slug);

  if (!area) {
    return {
      title: 'Locality Not Found',
    };
  }

  const canonicalUrl = `${SITE_CONFIG.siteUrl}/${area.slug}`;

  return {
    title: area.seoTitle,
    description: area.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      siteName: SITE_CONFIG.brandName,
      title: `${area.seoTitle} | ${SITE_CONFIG.brandName}`,
      description: area.seoDescription,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${area.seoTitle} | ${SITE_CONFIG.brandName}`,
      description: area.seoDescription,
    },
  };
}

export default async function AreaPage({ params }: AreaPageProps) {
  const { area: slug } = await params;
  const area = getAreaBySlug(slug);

  if (!area) {
    notFound();
  }

  const dealers = getDealersByArea(area.slug);
  const sectors = getAreaSectors(dealers);
  const summary = getAreaSummaries().find((item) => item.area.slug === area.slug);
  const otherAreas = getAreaSummaries().filter(
    (item) => item.area.slug !== area.slug
  );
  const onboardingUrl = buildAgencyOnboardingUrl(area.name);
  const pageUrl = `${SITE_CONFIG.siteUrl}/${area.slug}`;

  const withPhoneCount = summary?.withPhoneCount ?? 0;
  const withWebsiteCount = summary?.withWebsiteCount ?? 0;
  const totalReviews = summary?.totalReviews ?? 0;
  const avgRating = summary?.avgRating ?? null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_CONFIG.siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `${area.name} Property Dealers`,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: area.seoTitle,
        description: area.seoDescription,
        url: pageUrl,
        about: {
          '@type': 'Place',
          name: `${area.name}, ${area.city}`,
          address: {
            '@type': 'PostalAddress',
            addressLocality: area.name,
            addressRegion: area.city,
            postalCode: area.pinCodes[0],
            addressCountry: 'IN',
          },
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: dealers.length,
          itemListElement: dealers.map((dealer, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'RealEstateAgent',
              name: dealer.agencyName,
              hasMap: dealer.googleMapsUrl,
              areaServed: `${dealer.sectorOrLocality}, ${area.city}`,
              address: {
                '@type': 'PostalAddress',
                streetAddress: dealer.address,
                addressLocality: area.city,
                addressCountry: 'IN',
              },
              ...(dealer.phoneE164 ? { telephone: dealer.phoneE164 } : {}),
              ...(dealer.website ? { url: dealer.website } : {}),
              ...(dealer.rating !== null &&
              dealer.reviewCount !== null &&
              dealer.reviewCount > 0
                ? {
                    aggregateRating: {
                      '@type': 'AggregateRating',
                      ratingValue: dealer.rating,
                      reviewCount: dealer.reviewCount,
                    },
                  }
                : {}),
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: area.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Full-Bleed Illustrated Locality Hero Banner */}
      <section className="relative overflow-hidden bg-[#0b1f3a] text-white">
        <Image
          src={area.imagePath}
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="pointer-events-none object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071529]/95 via-[#0b1f3a]/85 to-[#0b1f3a]/68"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 pb-9 pt-6 sm:px-6 sm:pb-11 sm:pt-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[13px] text-slate-300"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Localities</span>
            </Link>
            <span aria-hidden="true" className="text-slate-500">
              /
            </span>
            <span className="truncate font-semibold text-[#fbbf24]">
              {area.name}
            </span>
          </nav>

          {/* Banner Title Row */}
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#fde68a] backdrop-blur-sm">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {area.region} · PIN {area.pinCodes.join(', ')}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium text-sky-100 backdrop-blur-sm">
                  <TrainFront className="h-3 w-3 text-[#60a5fa]" aria-hidden="true" />
                  {area.metroCorridor}
                </span>
              </div>

              <h1 className="mt-3.5 font-display text-[34px] font-extrabold leading-[1.06] tracking-[-0.035em] text-white text-balance sm:text-[46px]">
                {area.name} Property Dealers
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-slate-200 sm:text-[16px]">
                {area.shortDescription} Compare ratings, filter by exact sector, and call or WhatsApp offices directly from this single page.
              </p>
            </div>

            <a
              href={onboardingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#059669] px-5 text-[14px] font-semibold text-white shadow-lg transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399] lg:self-end"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Add / Update {area.name} Office</span>
            </a>
          </div>

          {/* Translucent KPI Stat Tiles */}
          <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-sky-200">
                <Building2 className="h-3.5 w-3.5 text-[#60a5fa]" aria-hidden="true" />
                <span>Agencies</span>
              </dt>
              <dd className="mt-1 font-display text-[22px] font-extrabold tabular-nums text-white">
                {formatNumber(dealers.length)} Listed
              </dd>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-200">
                <Phone className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
                <span>With Phone</span>
              </dt>
              <dd className="mt-1 font-display text-[22px] font-extrabold tabular-nums text-white">
                {formatNumber(withPhoneCount)} of {formatNumber(dealers.length)}
              </dd>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-sky-200">
                <Globe className="h-3.5 w-3.5 text-[#93c5fd]" aria-hidden="true" />
                <span>With Website</span>
              </dt>
              <dd className="mt-1 font-display text-[22px] font-extrabold tabular-nums text-white">
                {formatNumber(withWebsiteCount)} Listed
              </dd>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-200">
                <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" aria-hidden="true" />
                <span>Google Reviews</span>
              </dt>
              <dd className="mt-1 truncate font-display text-[20px] font-extrabold tabular-nums text-white">
                {formatNumber(totalReviews)}
                {avgRating !== null ? ` (${avgRating.toFixed(1)} avg)` : ''}
              </dd>
            </div>
          </dl>

          {/* Popular Pockets Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-300">
              Key Pockets:
            </span>
            {area.popularSubLocalities.map((sub) => (
              <span
                key={sub}
                className="rounded-full border border-white/20 bg-[#0b1f3a]/60 px-2.5 py-0.5 text-[11px] font-medium text-slate-100"
              >
                {sub}
              </span>
            ))}
          </div>

          {area.coverageNote && (
            <p className="mt-3 flex items-start gap-2 text-[12px] text-slate-300">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fbbf24]" aria-hidden="true" />
              <span>
                {area.coverageNote} Snapshot date: {SITE_CONFIG.datasetUpdatedLabel}.
              </span>
            </p>
          )}
        </div>
      </section>

      {/* Main Interactive Directory Band */}
      <section
        aria-label={`Property dealer directory for ${area.name}`}
        className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-10"
      >
        <h2 className="sr-only">Browse and contact dealers in {area.name}</h2>
        <DealerDirectory area={area} dealers={dealers} sectors={sectors} />
      </section>

      {/* Local Buyer Tips & FAQ Accordion */}
      <section
        aria-labelledby="buyer-guide-heading"
        className="border-t border-[#e2e8f0] bg-white"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Buyer Checklist */}
            <div className="lg:col-span-5">
              <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#059669]">
                <span aria-hidden="true" className="h-1.5 w-4 rounded-full bg-[#059669]" />
                Buyer Checklist
              </p>
              <h2
                id="buyer-guide-heading"
                className="mt-2 font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[#0b1f3a] text-balance"
              >
                Before contacting dealers in {area.name}
              </h2>
              <ul className="mt-5 space-y-3">
                {area.buyerTips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-[14px] leading-[1.6] text-[#334155]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQs */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8]">
                <span aria-hidden="true" className="h-1.5 w-4 rounded-full bg-[#1d4ed8]" />
                Common Questions
              </p>
              <h2 className="mt-2 font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[#0b1f3a]">
                {area.name} directory FAQs
              </h2>

              <div className="mt-5 divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0px_1px_2px_rgba(11,31,58,0.04)]">
                {area.faqs.map((faq, idx) => (
                  <details
                    key={faq.question}
                    open={idx === 0}
                    className="group p-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[15px] font-bold tracking-[-0.015em] text-[#0b1f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#1d4ed8] transition-transform duration-150 group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 max-w-2xl text-[14px] leading-[1.65] text-[#475569]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Switch to Other Locality (Rich Visual Card) */}
      {otherAreas.length > 0 && (
        <section
          aria-labelledby="other-areas-heading"
          className="border-t border-[#e2e8f0] bg-[#eef2f8]"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8]">
                  Switch Locality
                </p>
                <h2
                  id="other-areas-heading"
                  className="mt-1 font-display text-[24px] font-extrabold tracking-[-0.025em] text-[#0b1f3a]"
                >
                  Explore other active localities
                </h2>
              </div>
              <Link
                href="/#localities"
                className="hidden shrink-0 items-center gap-1 rounded text-[13px] font-semibold text-[#1d4ed8] hover:text-[#1e40af] sm:inline-flex"
              >
                <span>All {AREAS.length} localities</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherAreas.map(({ area: other, dealerCount, withPhoneCount: otherPhones }) => (
                <Link
                  key={other.slug}
                  href={`/${other.slug}`}
                  className="group flex items-center gap-4 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-3 pr-5 shadow-[0px_1px_2px_rgba(11,31,58,0.04)] transition-[border-color,box-shadow] hover:border-[#1d4ed8]/50 hover:shadow-[0px_8px_24px_-12px_rgba(11,31,58,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                >
                  <Image
                    src={other.imagePath}
                    alt={other.imageAlt}
                    width={160}
                    height={100}
                    unoptimized
                    className="h-20 w-28 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[18px] font-bold text-[#0b1f3a]">
                      {other.name} Property Dealers
                    </p>
                    <p className="truncate text-[13px] text-[#475569]">
                      {formatNumber(dealerCount)} agencies · {formatNumber(otherPhones)} phones
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d4ed8] transition-colors group-hover:bg-[#1d4ed8] group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
