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

  // Hydrate URL query parameters after mount so initial static HTML renders all dealers cleanly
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
      {/* Sticky Filter Toolbar below Navbar */}
      <div className="sticky top-14 z-30 -mx-4 border-b border-[#ebebeb] bg-[#fafafa]/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-[12px] sm:border sm:bg-white/95 sm:px-4 sm:py-3.5 sm:shadow-[0px_1px_1px_rgba(0,0,0,0.04)]">
        {/* Row 1: Quick Filter Pills */}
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
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-1 ${
                  isSelected
                    ? 'bg-[#171717] text-white'
                    : 'border border-[#ebebeb] bg-white text-[#4d4d4d] hover:border-[#d4d4d4] hover:text-[#171717]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected ? 'text-white/75' : 'text-[#666666]'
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
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]"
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
              className="h-10 w-full rounded-[6px] border border-[#ebebeb] bg-[#fafafa] pl-9 pr-9 text-[14px] text-[#171717] placeholder:text-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0070f3]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label="Clear dealer search"
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-[4px] text-[#666666] transition-colors hover:bg-[#ebebeb] hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center lg:shrink-0">
            {/* Sector Dropdown */}
            <div className="relative min-w-0 sm:w-[210px]">
              <label htmlFor="dealer-sector-select" className="sr-only">
                Filter by sector or locality
              </label>
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666666]"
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
                className="h-10 w-full appearance-none rounded-[6px] border border-[#ebebeb] bg-white pl-8 pr-7 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#0070f3]/20"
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
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#666666]"
              >
                ▾
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="relative min-w-0 sm:w-[172px]">
              <label htmlFor="dealer-sort-select" className="sr-only">
                Sort dealers
              </label>
              <SlidersHorizontal
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666666]"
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
                className="h-10 w-full appearance-none rounded-[6px] border border-[#ebebeb] bg-white pl-8 pr-7 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#0070f3]/20"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#666666]"
              >
                ▾
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Results Meta Line */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5 text-[13px] text-[#666666]">
        <p aria-live="polite" className="tabular-nums">
          Showing{' '}
          <span className="font-medium text-[#171717]">
            {formatNumber(visibleDealers.length)}
          </span>{' '}
          of {formatNumber(dealers.length)} agencies in {area.name}
          {selectedSector !== 'All' && (
            <>
              {' '}
              · <span className="text-[#171717]">{selectedSector}</span>
            </>
          )}
        </p>

        <div className="flex items-center gap-3">
          {expandedId && (
            <button
              type="button"
              onClick={() => setExpandedId(null)}
              className="rounded-[4px] text-[13px] font-medium text-[#4d4d4d] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              Collapse Open Card
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-[4px] text-[13px] font-medium text-[#0070f3] transition-colors hover:text-[#0761d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Dealer Cards */}
      {visibleDealers.length === 0 ? (
        <div className="mt-4 rounded-[12px] border border-[#ebebeb] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#ebebeb] bg-[#fafafa] text-[#4d4d4d]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#171717]">
            No dealers match your current filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#4d4d4d]">
            Try choosing “All Sectors”, clearing your search text, or switching back to All Dealers in {area.name}.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-[6px] bg-[#171717] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
          >
            Show All {dealers.length} Dealers
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3.5">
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
