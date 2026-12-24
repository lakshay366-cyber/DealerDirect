'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
      {/* Search Bar & Region Chips */}
      <div className="rounded-2xl border border-[#e2e8f0] bg-white p-3.5 shadow-[0px_1px_2px_rgba(11,31,58,0.04),0px_4px_14px_-4px_rgba(11,31,58,0.07)] sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="area-search-input" className="sr-only">
              Search locality, sector, pin code, or metro line
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1d4ed8]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="area-search-input"
              name="area-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by Rohini, Dwarka, Noida, Gurugram, sector, PIN, or metro…"
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] pl-10 pr-20 text-[15px] text-[#0f172a] placeholder:text-[#64748b] transition-colors focus:border-[#1d4ed8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear locality search"
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748b] transition-colors hover:bg-[#e2e8f0] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#64748b] sm:inline-flex"
              >
                /
              </kbd>
            )}
          </div>

          <div
            aria-live="polite"
            className="flex items-center justify-between gap-3 px-1 text-[13px] text-[#64748b] sm:shrink-0 sm:px-2"
          >
            <span className="font-medium tabular-nums text-[#0b1f3a]">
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
                className="rounded font-semibold text-[#1d4ed8] transition-colors hover:text-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {regions.length > 1 && (
          <div
            role="group"
            aria-label="Filter localities by region"
            className="mt-3 flex flex-wrap gap-2 border-t border-[#f1f5f9] pt-3"
          >
            <button
              type="button"
              aria-pressed={selectedRegion === 'All'}
              onClick={() => setSelectedRegion('All')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1 ${
                selectedRegion === 'All'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#1d4ed8]/40 hover:text-[#1d4ed8]'
              }`}
            >
              <span>All Regions</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  selectedRegion === 'All' ? 'text-white/80' : 'text-[#64748b]'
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
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1 ${
                    active
                      ? 'bg-[#1d4ed8] text-white'
                      : 'border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#1d4ed8]/40 hover:text-[#1d4ed8]'
                  }`}
                >
                  <span>{region}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/80' : 'text-[#64748b]'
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

      {/* Rich Visual Locality Showcase Cards */}
      {filteredSummaries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#e2e8f0] bg-white px-6 py-12 text-center shadow-[0px_1px_2px_rgba(11,31,58,0.04)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d4ed8]">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-[19px] font-bold tracking-[-0.02em] text-[#0b1f3a]">
            No matching localities found
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#334155]">
            Currently we cover Rohini, Dwarka, Noida, and Gurugram. Try searching a sector or PIN code like “110085”, “201309”, or “122009”, or request a new locality on WhatsApp.
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedRegion('All');
              }}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#cbd5e1] bg-white px-5 text-[14px] font-semibold text-[#0b1f3a] transition-colors hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] sm:w-auto"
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
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Request This Locality</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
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
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0px_1px_2px_rgba(11,31,58,0.04),0px_4px_14px_-4px_rgba(11,31,58,0.07)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#1d4ed8]/45 hover:shadow-[0px_4px_12px_-2px_rgba(11,31,58,0.08),0px_18px_36px_-14px_rgba(11,31,58,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
              >
                {/* Illustrated Skyline Header Banner */}
                <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-[#0b1f3a]">
                  <Image
                    src={area.imagePath}
                    alt={area.imageAlt}
                    width={1200}
                    height={675}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0b1f3a]/90 via-[#0b1f3a]/30 to-transparent"
                  />

                  {/* Top Badges */}
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3a]/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                      <MapPin className="h-3 w-3 text-[#fbbf24]" aria-hidden="true" />
                      {area.region}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold tabular-nums text-[#0b1f3a] shadow-md">
                      {formatNumber(dealerCount)} Agencies
                    </span>
                  </div>

                  {/* Overlaid Headline */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-display text-[28px] font-extrabold leading-none tracking-[-0.03em] text-white drop-shadow-sm sm:text-[32px]">
                        {area.name}
                      </h3>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-sky-100">
                        <TrainFront className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                        <span>{area.metroCorridor}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">PIN {area.pinCodes[0]}</span>
                      </p>
                    </div>
                    {avgRating !== null && (
                      <div className="shrink-0 rounded-xl bg-[#0b1f3a]/80 px-3 py-1.5 text-right backdrop-blur-sm ring-1 ring-white/15">
                        <p className="inline-flex items-center gap-1 font-mono text-[14px] font-bold tabular-nums text-[#fbbf24]">
                          <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" aria-hidden="true" />
                          {avgRating.toFixed(1)}
                        </p>
                        <p className="text-[10px] font-medium tabular-nums text-slate-200">
                          {formatNumber(totalReviews)} reviews
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-[14px] leading-[1.6] text-[#334155]">
                    {area.shortDescription}
                  </p>

                  {/* Color-coded Metric Tiles */}
                  <div className="mt-5 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-3">
                      <p className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#1e40af]">
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>Phones</span>
                      </p>
                      <p className="mt-1 font-display text-[19px] font-bold tabular-nums text-[#0b1f3a]">
                        {formatNumber(withPhoneCount)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3">
                      <p className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#b45309]">
                        <Star className="h-3 w-3 fill-[#d97706] text-[#d97706]" aria-hidden="true" />
                        <span>4.5+ Rated</span>
                      </p>
                      <p className="mt-1 font-display text-[19px] font-bold tabular-nums text-[#0b1f3a]">
                        {formatNumber(topRatedCount)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-3">
                      <p className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#047857]">
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        <span>Websites</span>
                      </p>
                      <p className="mt-1 font-display text-[19px] font-bold tabular-nums text-[#0b1f3a]">
                        {formatNumber(withWebsiteCount)}
                      </p>
                    </div>
                  </div>

                  {/* Pocket Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {area.popularSubLocalities.slice(0, 5).map((sub) => (
                      <span
                        key={sub}
                        className="rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-0.5 text-[11px] font-medium text-[#334155]"
                      >
                        {sub}
                      </span>
                    ))}
                    {area.popularSubLocalities.length > 5 && (
                      <span className="rounded-full bg-[#eef2f8] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">
                        +{area.popularSubLocalities.length - 5} more
                      </span>
                    )}
                  </div>

                  {/* Action Footer Bar */}
                  <div className="mt-auto pt-5">
                    <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-4 text-[14px] font-semibold text-white shadow-sm transition-colors group-hover:bg-[#1e40af]">
                      <span>Explore {area.name} Dealers</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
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
