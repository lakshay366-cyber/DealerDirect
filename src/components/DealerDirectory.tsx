'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DealerCard } from '@/components/DealerCard';
import type {
  Area,
  Dealer,
  DealerFilterTab,
  DealerSortOption,
} from '@/lib/types';
import { formatNumber } from '@/lib/config';
import { trackLeadClick } from '@/lib/analytics';

interface DealerDirectoryProps {
  area: Area;
  dealers: Dealer[];
  sectors: Array<{ name: string; count: number }>;
}

const FILTER_TABS: Array<{ value: DealerFilterTab; label: string }> = [
  { value: 'All', label: 'All Dealers' },
  { value: 'WithPhone', label: 'With Phone' },
  { value: 'TopRated', label: 'Rated 4.5+' },
  { value: 'WithWebsite', label: 'With Website' },
];

const SORT_OPTIONS: Array<{ value: DealerSortOption; label: string }> = [
  { value: 'reviews', label: 'Most Reviewed' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'sector', label: 'Sector (1 → Z)' },
  { value: 'name', label: 'Name (A–Z)' },
];

function isValidTab(value: string | null): value is DealerFilterTab {
  return (
    value === 'All' ||
    value === 'WithPhone' ||
    value === 'TopRated' ||
    value === 'WithWebsite'
  );
}

function isValidSort(value: string | null): value is DealerSortOption {
  return (
    value === 'reviews' ||
    value === 'rating' ||
    value === 'sector' ||
    value === 'name'
  );
}

export function DealerDirectory({
  area,
  dealers,
  sectors,
}: DealerDirectoryProps) {
  const [activeTab, setActiveTab] = useState<DealerFilterTab>('All');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<DealerSortOption>('reviews');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [urlHydrated, setUrlHydrated] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const readFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const sectorParam = params.get('sector');
      const qParam = params.get('q');
      const sortParam = params.get('sort');
      const openParam = params.get('open');

      setActiveTab(isValidTab(tabParam) ? tabParam : 'All');
      setSelectedSector(
        sectorParam && sectors.some((s) => s.name === sectorParam)
          ? sectorParam
          : 'All'
      );
      setQuery(qParam ?? '');
      setSortBy(isValidSort(sortParam) ? sortParam : 'reviews');
      setExpandedId(
        openParam && dealers.some((d) => d.id === openParam) ? openParam : null
      );
      setUrlHydrated(true);
    };

    readFromUrl();
    window.addEventListener('popstate', readFromUrl);
    return () => window.removeEventListener('popstate', readFromUrl);
  }, [dealers, sectors]);

  useEffect(() => {
    if (!urlHydrated) return;

    const params = new URLSearchParams(window.location.search);

    if (activeTab !== 'All') {
      params.set('tab', activeTab);
    } else {
      params.delete('tab');
    }

    if (selectedSector !== 'All') {
      params.set('sector', selectedSector);
    } else {
      params.delete('sector');
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      params.set('q', trimmedQuery);
    } else {
      params.delete('q');
    }

    if (sortBy !== 'reviews') {
      params.set('sort', sortBy);
    } else {
      params.delete('sort');
    }

    if (expandedId) {
      params.set('open', expandedId);
    } else {
      params.delete('open');
    }

    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeTab, selectedSector, query, sortBy, expandedId, urlHydrated]);

  const tabCounts = useMemo<Record<DealerFilterTab, number>>(() => {
    let withPhone = 0;
    let topRated = 0;
    let withWebsite = 0;

    for (const d of dealers) {
      if (d.hasPhone) withPhone += 1;
      if (d.rating !== null && d.rating >= 4.5) topRated += 1;
      if (d.website !== null) withWebsite += 1;
    }

    return {
      All: dealers.length,
      WithPhone: withPhone,
      TopRated: topRated,
      WithWebsite: withWebsite,
    };
  }, [dealers]);

  const visibleDealers = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    const filtered = dealers.filter((dealer) => {
      if (activeTab === 'WithPhone' && !dealer.hasPhone) return false;
      if (
        activeTab === 'TopRated' &&
        (dealer.rating === null || dealer.rating < 4.5)
      ) {
        return false;
      }
      if (activeTab === 'WithWebsite' && dealer.website === null) return false;
      if (selectedSector !== 'All' && dealer.sectorGroup !== selectedSector) {
        return false;
      }
      if (!trimmed) return true;

      const haystack = [
        dealer.id,
        dealer.agencyName,
        dealer.sectorOrLocality,
        dealer.sectorGroup,
        dealer.address,
        dealer.phoneDisplay ?? '',
        dealer.phoneE164 ?? '',
        dealer.website ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(trimmed);
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'rating': {
          const rDelta = (b.rating ?? -1) - (a.rating ?? -1);
          if (rDelta !== 0) return rDelta;
          return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
        }
        case 'sector': {
          const sDelta = a.sectorGroup.localeCompare(b.sectorGroup, undefined, {
            numeric: true,
          });
          if (sDelta !== 0) return sDelta;
          return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
        }
        case 'name':
          return a.agencyName.localeCompare(b.agencyName);
        case 'reviews':
        default: {
          const cDelta = (b.reviewCount ?? -1) - (a.reviewCount ?? -1);
          if (cDelta !== 0) return cDelta;
          return (b.rating ?? -1) - (a.rating ?? -1);
        }
      }
    });

    return sorted;
  }, [dealers, activeTab, selectedSector, query, sortBy]);

  const hasActiveFilters =
    activeTab !== 'All' ||
    selectedSector !== 'All' ||
    query.trim().length > 0 ||
    sortBy !== 'reviews';

  const handleToggleExpand = useCallback((dealerId: string) => {
    setExpandedId((prev) => (prev === dealerId ? null : dealerId));
  }, []);

  function resetFilters() {
    setActiveTab('All');
    setSelectedSector('All');
    setQuery('');
    setSortBy('reviews');
    trackLeadClick({
      action: 'filter_change',
      areaSlug: area.slug,
      source: 'dealer_directory',
      label: 'reset_all',
    });
  }

  return (
    <div className="w-full">
      {/* Sticky Elevated Filter Toolbar below h-16 Navbar */}
      <div className="sticky top-16 z-30 -mx-4 border-b border-[#e2e8f0] bg-white/95 px-4 py-3.5 shadow-[0px_6px_20px_-10px_rgba(11,31,58,0.12)] backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4 sm:py-4">
        {/* Row 1: Commercial Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter dealers"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeTab === tab.value;
            const count = tabCounts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveTab(tab.value);
                  trackLeadClick({
                    action: 'filter_change',
                    areaSlug: area.slug,
                    source: 'dealer_directory_tab',
                    label: tab.value,
                  });
                }}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1 ${
                  isSelected
                    ? 'bg-[#0b1f3a] text-white shadow-xs'
                    : 'border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#1d4ed8]/40 hover:bg-[#eff6ff] hover:text-[#1d4ed8]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-[#475569]'
                  }`}
                >
                  {formatNumber(count)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Row 2: Search + Sector Filter + Sort */}
        <div className="mt-3 flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="dealer-search-input" className="sr-only">
              Search property dealers in {area.name}
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1d4ed8]"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              id="dealer-search-input"
              name="dealer-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${area.name} dealer name, sector, address, or phone…`}
              autoComplete="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] pl-10 pr-9 text-[14px] text-[#0f172a] placeholder:text-[#64748b] transition-colors focus:border-[#1d4ed8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label="Clear dealer search"
                className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-[#e2e8f0] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center lg:shrink-0">
            {/* Sector Dropdown */}
            <div className="relative min-w-0 sm:w-[215px]">
              <label htmlFor="dealer-sector-select" className="sr-only">
                Filter by sector or locality
              </label>
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1d4ed8]"
                aria-hidden="true"
              />
              <select
                id="dealer-sector-select"
                name="dealer-sector"
                value={selectedSector}
                onChange={(e) => {
                  setSelectedSector(e.target.value);
                  trackLeadClick({
                    action: 'filter_change',
                    areaSlug: area.slug,
                    source: 'dealer_directory_sector',
                    label: e.target.value,
                  });
                }}
                className="h-11 w-full appearance-none rounded-xl border border-[#cbd5e1] bg-white pl-8 pr-7 text-[13px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/50 focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
              >
                <option value="All">All Sectors ({dealers.length})</option>
                {sectors.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.count})
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#64748b]"
              >
                ▾
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="relative min-w-0 sm:w-[178px]">
              <label htmlFor="dealer-sort-select" className="sr-only">
                Sort dealers
              </label>
              <SlidersHorizontal
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#0b1f3a]"
                aria-hidden="true"
              />
              <select
                id="dealer-sort-select"
                name="dealer-sort"
                value={sortBy}
                onChange={(e) => {
                  const val = e.target.value;
                  if (isValidSort(val)) {
                    setSortBy(val);
                  }
                }}
                className="h-11 w-full appearance-none rounded-xl border border-[#cbd5e1] bg-white pl-8 pr-7 text-[13px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/50 focus:border-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#64748b]"
              >
                ▾
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Results Meta Line */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-0.5 text-[13px] text-[#475569]">
        <p aria-live="polite" className="tabular-nums">
          Showing{' '}
          <span className="font-bold text-[#0b1f3a]">
            {formatNumber(visibleDealers.length)}
          </span>{' '}
          of {formatNumber(dealers.length)} agencies in {area.name}
          {selectedSector !== 'All' && (
            <>
              {' '}
              · <span className="font-semibold text-[#1d4ed8]">{selectedSector}</span>
            </>
          )}
        </p>

        <div className="flex items-center gap-3">
          {expandedId && (
            <button
              type="button"
              onClick={() => setExpandedId(null)}
              className="rounded text-[13px] font-semibold text-[#334155] transition-colors hover:text-[#0b1f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              Collapse Open Card
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded text-[13px] font-semibold text-[#1d4ed8] transition-colors hover:text-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Dealer Cards */}
      {visibleDealers.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-[#e2e8f0] bg-white px-6 py-12 text-center shadow-[0px_1px_2px_rgba(11,31,58,0.04)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d4ed8]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-[19px] font-bold tracking-[-0.02em] text-[#0b1f3a]">
            No dealers match your current filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#475569]">
            Try choosing “All Sectors”, clearing your search text, or switching back to All Dealers in {area.name}.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#1d4ed8] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            Show All {dealers.length} Dealers
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {visibleDealers.map((dealer) => (
            <DealerCard
              key={dealer.id}
              dealer={dealer}
              area={area}
              isExpanded={expandedId === dealer.id}
              onToggleExpand={handleToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}
