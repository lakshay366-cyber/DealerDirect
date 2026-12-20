'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Star,
  TrainFront,
  X,
} from 'lucide-react';
import type { AreaSummary } from '@/lib/types';
import { buildWhatsAppUrl, formatNumber, SITE_CONFIG } from '@/lib/config';
import { trackLeadClick } from '@/lib/analytics';

interface AreaSearchProps {
  summaries: AreaSummary[];
  regions: string[];
}

export function AreaSearch({ summaries, regions }: AreaSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === '/' && !isEditable && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredSummaries = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    return summaries.filter(({ area }) => {
      const matchesRegion =
        selectedRegion === 'All' || area.region === selectedRegion;

      if (!matchesRegion) return false;
      if (!trimmed) return true;

      const searchable = [
        area.name,
        area.region,
        area.city,
        area.shortDescription,
        area.coverageSummary,
        area.metroCorridor,
        ...area.pinCodes,
        ...area.popularSubLocalities,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(trimmed);
    });
  }, [summaries, query, selectedRegion]);

  const regionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of summaries) {
      counts.set(item.area.region, (counts.get(item.area.region) ?? 0) + 1);
    }
    return counts;
  }, [summaries]);

  const hasFilters = query.trim().length > 0 || selectedRegion !== 'All';

  const requestAreaUrl = buildWhatsAppUrl(
    SITE_CONFIG.adminWhatsApp,
    `Hi ${SITE_CONFIG.brandName}, could you add local property dealers for “${query.trim() || 'my locality'}”?`
  );

  return (
    <div className="w-full">
      {/* Search Bar & Live Count */}
      <div className="rounded-[12px] border border-[#ebebeb] bg-white p-3 shadow-[0px_1px_1px_rgba(0,0,0,0.04)] sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="area-search-input" className="sr-only">
              Search locality, sector, pin code, or metro line
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="area-search-input"
              name="area-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Rohini, Dwarka, sector, pin code, or metro line…"
              autoComplete="off"
              spellCheck={false}
              className="h-11 w-full rounded-[6px] border border-[#ebebeb] bg-[#fafafa] pl-10 pr-20 text-[15px] text-[#171717] placeholder:text-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0070f3]/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear locality search"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#666666] transition-colors hover:bg-[#ebebeb] hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[4px] border border-[#ebebeb] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#666666] sm:inline-flex"
              >
                /
              </kbd>
            )}
          </div>

          <div
            aria-live="polite"
            className="flex items-center justify-between gap-3 px-1 text-[13px] text-[#666666] sm:shrink-0 sm:px-2"
          >
            <span className="tabular-nums">
              {filteredSummaries.length} of {summaries.length}{' '}
              {summaries.length === 1 ? 'locality' : 'localities'}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedRegion('All');
                }}
                className="rounded-[4px] font-medium text-[#0070f3] transition-colors hover:text-[#0761d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Region Filter Pills */}
        {regions.length > 1 && (
          <div
            role="group"
            aria-label="Filter localities by region"
            className="mt-3 flex flex-wrap gap-2 border-t border-[#f2f2f2] pt-3"
          >
            <button
              type="button"
              aria-pressed={selectedRegion === 'All'}
              onClick={() => setSelectedRegion('All')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-1 ${
                selectedRegion === 'All'
                  ? 'bg-[#171717] text-white'
                  : 'border border-[#ebebeb] bg-white text-[#4d4d4d] hover:border-[#d4d4d4] hover:text-[#171717]'
              }`}
            >
              <span>All Regions</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  selectedRegion === 'All' ? 'text-white/75' : 'text-[#666666]'
                }`}
              >
                {summaries.length}
              </span>
            </button>

            {regions.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedRegion(region)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-1 ${
                    active
                      ? 'bg-[#171717] text-white'
                      : 'border border-[#ebebeb] bg-white text-[#4d4d4d] hover:border-[#d4d4d4] hover:text-[#171717]'
                  }`}
                >
                  <span>{region}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/75' : 'text-[#666666]'
                    }`}
                  >
                    {regionCounts.get(region) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick-Select Locality Grid (2 spacious cards for Rohini & Dwarka) */}
      {filteredSummaries.length === 0 ? (
        <div className="mt-5 rounded-[12px] border border-[#ebebeb] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#ebebeb] bg-[#fafafa] text-[#4d4d4d]">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#171717]">
            No matching localities found
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#4d4d4d]">
            Currently we cover Rohini and Dwarka. Try searching a sector or pin code like “110085” or “110075”, or request a new area below.
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedRegion('All');
              }}
              className="inline-flex h-10 w-full items-center justify-center rounded-[6px] border border-[#ebebeb] bg-white px-4 text-[14px] font-medium text-[#171717] transition-colors hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:w-auto"
            >
              Show All Localities
            </button>
            <a
              href={requestAreaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackLeadClick({
                  action: 'list_agency',
                  source: 'area_empty_state',
                  label: query.trim() || 'requested_locality',
                })
              }
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-[#171717] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Request This Locality</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredSummaries.map(
            ({
              area,
              dealerCount,
              withPhoneCount,
              withWebsiteCount,
              topRatedCount,
              totalReviews,
              avgRating,
            }) => (
              <Link
                key={area.slug}
                href={`/${area.slug}`}
                onClick={() =>
                  trackLeadClick({
                    action: 'area_select',
                    areaSlug: area.slug,
                    source: 'home_locality_grid',
                    label: area.name,
                  })
                }
                className="group flex h-full flex-col rounded-[12px] border border-[#ebebeb] bg-white p-6 transition-[border-color,box-shadow] duration-150 hover:border-[#c8c8c8] hover:shadow-[0px_1px_1px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa]"
              >
                {/* Eyebrow & Dealer Count */}
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[#666666]">
                    {area.region} · PIN {area.pinCodes.slice(0, 2).join(', ')}
                  </span>
                  <span className="shrink-0 rounded-full border border-[#ebebeb] bg-[#fafafa] px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#171717]">
                    {formatNumber(dealerCount)} dealers
                  </span>
                </div>

                {/* Area Name */}
                <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.03em] text-[#171717] transition-colors group-hover:text-[#000000]">
                  {area.name}
                </h3>

                {/* Coverage Description */}
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#4d4d4d]">
                  {area.shortDescription}
                </p>

                {/* Live Dataset Stats Row */}
                <div className="mt-5 grid grid-cols-3 gap-3 rounded-[8px] border border-[#f2f2f2] bg-[#fafafa] p-3">
                  <div>
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.04em] text-[#666666]">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>Phones</span>
                    </p>
                    <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#171717]">
                      {formatNumber(withPhoneCount)}
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.04em] text-[#666666]">
                      <Star className="h-3 w-3 text-[#f5a623]" aria-hidden="true" />
                      <span>Rated 4.5+</span>
                    </p>
                    <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#171717]">
                      {formatNumber(topRatedCount)}
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.04em] text-[#666666]">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      <span>Websites</span>
                    </p>
                    <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#171717]">
                      {formatNumber(withWebsiteCount)}
                    </p>
                  </div>
                </div>

                {/* Popular Pockets Chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {area.popularSubLocalities.slice(0, 5).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full border border-[#ebebeb] bg-white px-2.5 py-0.5 text-[11px] text-[#4d4d4d]"
                    >
                      {sub}
                    </span>
                  ))}
                  {area.popularSubLocalities.length > 5 && (
                    <span className="rounded-full bg-[#f2f2f2] px-2.5 py-0.5 text-[11px] text-[#666666]">
                      +{area.popularSubLocalities.length - 5} more
                    </span>
                  )}
                </div>

                {/* Footer Meta */}
                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between gap-2 border-t border-[#f2f2f2] pt-3.5 text-[13px]">
                    <span className="inline-flex min-w-0 items-center gap-2 text-[#4d4d4d]">
                      <TrainFront className="h-3.5 w-3.5 shrink-0 text-[#666666]" aria-hidden="true" />
                      <span className="truncate">{area.metroCorridor}</span>
                      {avgRating !== null && (
                        <>
                          <span aria-hidden="true" className="text-[#d4d4d4]">
                            ·
                          </span>
                          <span className="shrink-0 tabular-nums text-[#666666]">
                            {avgRating.toFixed(1)} avg ({formatNumber(totalReviews)} reviews)
                          </span>
                        </>
                      )}
                    </span>
                    <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-medium text-[#171717]">
                      <span>Open</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
