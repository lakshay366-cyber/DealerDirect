import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Globe,
  Info,
  MapPin,
  Phone,
  Star,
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

      {/* Area Header Band */}
      <section className="border-b border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-[1200px] px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[13px] text-[#666666]"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-[4px] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Localities</span>
            </Link>
            <span aria-hidden="true" className="text-[#d4d4d4]">
              /
            </span>
            <span className="truncate font-medium text-[#171717]">
              {area.name}
            </span>
          </nav>

          {/* Header Copy */}
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
                {area.region} · PIN {area.pinCodes.join(', ')}
              </p>
              <h1 className="mt-2 text-[32px] font-semibold leading-[1.08] tracking-[-0.04em] text-[#171717] text-balance sm:text-[42px]">
                {area.name} Property Dealers
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-[#4d4d4d] sm:text-[16px]">
                {area.shortDescription} Compare ratings, filter by exact sector, and contact offices directly from this single page.
              </p>
            </div>

            <a
              href={onboardingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-[6px] border border-[#ebebeb] bg-[#fafafa] px-4 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] lg:self-end"
            >
              <span>Add / update {area.name} office</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
            </a>
          </div>

          {/* Crisp Hairline Area Metrics from Real Data */}
          <dl className="mt-6 grid grid-cols-2 divide-y divide-[#ebebeb] overflow-hidden rounded-[12px] border border-[#ebebeb] bg-[#fafafa] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-3 sm:px-5">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                <Building2 className="h-3 w-3" aria-hidden="true" />
                <span>Agencies</span>
              </dt>
              <dd className="mt-1 text-[17px] font-semibold tabular-nums text-[#171717]">
                {formatNumber(dealers.length)} Listed
              </dd>
            </div>

            <div className="border-l border-[#ebebeb] px-4 py-3 sm:border-l-0 sm:px-5">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                <Phone className="h-3 w-3" aria-hidden="true" />
                <span>With Phone</span>
              </dt>
              <dd className="mt-1 text-[17px] font-semibold tabular-nums text-[#171717]">
                {formatNumber(withPhoneCount)} of {formatNumber(dealers.length)}
              </dd>
            </div>

            <div className="px-4 py-3 sm:px-5">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                <Globe className="h-3 w-3 text-[#0070f3]" aria-hidden="true" />
                <span>With Website</span>
              </dt>
              <dd className="mt-1 text-[17px] font-semibold tabular-nums text-[#171717]">
                {formatNumber(withWebsiteCount)} Listed
              </dd>
            </div>

            <div className="border-l border-[#ebebeb] px-4 py-3 sm:border-l-0 sm:px-5">
              <dt className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
                <Star className="h-3 w-3 text-[#f5a623]" aria-hidden="true" />
                <span>Google Reviews</span>
              </dt>
              <dd className="mt-1 truncate text-[16px] font-semibold tabular-nums text-[#171717]">
                {formatNumber(totalReviews)}
                {avgRating !== null ? ` (${avgRating.toFixed(1)} avg)` : ''}
              </dd>
            </div>
          </dl>

          {/* Popular Sub-localities + Snapshot Note */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] text-[#666666]">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Key Pockets:
            </span>
            {area.popularSubLocalities.map((sub) => (
              <span
                key={sub}
                className="rounded-full border border-[#ebebeb] bg-white px-2.5 py-0.5 text-[12px] text-[#4d4d4d]"
              >
                {sub}
              </span>
            ))}
          </div>

          {area.coverageNote && (
            <p className="mt-3 flex items-start gap-2 text-[12px] text-[#666666]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
        className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10"
      >
        <h2 className="sr-only">Browse and contact dealers in {area.name}</h2>
        <DealerDirectory area={area} dealers={dealers} sectors={sectors} />
      </section>

      {/* Local Buyer Tips & FAQ Accordion */}
      <section
        aria-labelledby="buyer-guide-heading"
        className="border-t border-[#ebebeb] bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Buyer Checklist */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
                Local Checklist
              </p>
              <h2
                id="buyer-guide-heading"
                className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#171717] text-balance"
              >
                Before contacting dealers in {area.name}
              </h2>
              <ul className="mt-5 space-y-3">
                {area.buyerTips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-3 rounded-[10px] border border-[#ebebeb] bg-[#fafafa] p-4 text-[14px] leading-[1.55] text-[#4d4d4d]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]"
                      aria-hidden="true"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQs */}
            <div className="lg:col-span-7">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
                Common Questions
              </p>
              <h2 className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-[#171717]">
                {area.name} directory FAQs
              </h2>

              <div className="mt-5 divide-y divide-[#ebebeb] rounded-[12px] border border-[#ebebeb] bg-white">
                {area.faqs.map((faq, idx) => (
                  <details
                    key={faq.question}
                    open={idx === 0}
                    className="group p-4 sm:p-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[4px] text-[15px] font-semibold tracking-[-0.015em] text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#666666] transition-transform duration-150 group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 max-w-2xl text-[14px] leading-[1.6] text-[#4d4d4d]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Switch to Other Locality */}
      {otherAreas.length > 0 && (
        <section
          aria-labelledby="other-areas-heading"
          className="border-t border-[#ebebeb] bg-[#fafafa]"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
                  Switch Locality
                </p>
                <h2
                  id="other-areas-heading"
                  className="mt-1 text-[22px] font-semibold tracking-[-0.025em] text-[#171717]"
                >
                  Other active locality
                </h2>
              </div>
              <Link
                href="/#localities"
                className="hidden shrink-0 items-center gap-1 rounded-[4px] text-[13px] font-medium text-[#0070f3] hover:text-[#0761d1] sm:inline-flex"
              >
                <span>All {AREAS.length} localities</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {otherAreas.map(({ area: other, dealerCount, withPhoneCount: otherPhones }) => (
                <Link
                  key={other.slug}
                  href={`/${other.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-[10px] border border-[#ebebeb] bg-white px-5 py-4 transition-colors hover:border-[#c8c8c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-semibold text-[#171717]">
                      {other.name} Property Dealers
                    </p>
                    <p className="truncate text-[13px] text-[#666666]">
                      {other.region} · {formatNumber(otherPhones)} direct phone numbers
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[12px] tabular-nums text-[#4d4d4d]">
                    <span>{formatNumber(dealerCount)} dealers</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#171717] transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
