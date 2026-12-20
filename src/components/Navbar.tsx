'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { buildAgencyOnboardingUrl, SITE_CONFIG } from '@/lib/config';
import { trackLeadClick } from '@/lib/analytics';

export interface NavAreaItem {
  slug: string;
  name: string;
  region: string;
  dealerCount: number;
}

interface NavbarProps {
  areas: NavAreaItem[];
}

export function Navbar({ areas }: NavbarProps) {
  const pathname = usePathname();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const switcherRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeSlug = useMemo(() => {
    const clean = pathname?.split('/').filter(Boolean)[0] ?? '';
    return areas.some((a) => a.slug === clean) ? clean : '';
  }, [pathname, areas]);

  const activeArea = useMemo(
    () => areas.find((a) => a.slug === activeSlug),
    [areas, activeSlug]
  );

  const filteredAreas = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return areas;
    return areas.filter(
      (a) =>
        a.name.toLowerCase().includes(trimmed) ||
        a.region.toLowerCase().includes(trimmed)
    );
  }, [areas, query]);

  const closeSwitcher = () => {
    setSwitcherOpen(false);
    setQuery('');
  };

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(event.target as Node)
      ) {
        setSwitcherOpen(false);
        setQuery('');
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSwitcherOpen(false);
        setQuery('');
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!switcherOpen) return;
    const id = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(id);
  }, [switcherOpen]);

  const onboardingUrl = buildAgencyOnboardingUrl(activeArea?.name);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#ebebeb] bg-[#fafafa]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand Wordmark */}
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-[6px] py-1 text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa]"
            onClick={() => {
              closeSwitcher();
              setMobileMenuOpen(false);
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="32" height="32" rx="8" fill="#171717" />
              <path
                d="M9 14.5L16 8.5L23 14.5V22.5C23 23.0523 22.5523 23.5 22 23.5H10C9.44772 23.5 9 23.0523 9 22.5V14.5Z"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M13.5 23.5V17.5H18.5V23.5"
                stroke="#50E3C2"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span
              translate="no"
              className="text-[15px] font-semibold tracking-[-0.025em] text-[#171717]"
            >
              {SITE_CONFIG.brandName}
            </span>
          </Link>

          {/* Desktop Divider + Area Switcher */}
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[#ebebeb] md:block"
          />

          <div ref={switcherRef} className="relative hidden md:block">
            <button
              type="button"
              onClick={() => {
                if (switcherOpen) {
                  closeSwitcher();
                } else {
                  setSwitcherOpen(true);
                }
              }}
              aria-expanded={switcherOpen}
              aria-haspopup="true"
              aria-label="Switch locality"
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#ebebeb] bg-white px-2.5 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#d4d4d4] hover:bg-[#fcfcfc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
              <span className="max-w-[160px] truncate">
                {activeArea ? activeArea.name : 'Select locality'}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#666666] transition-transform duration-150 ${
                  switcherOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {switcherOpen && (
              <div
                role="dialog"
                aria-label="Locality switcher"
                className="panel-reveal absolute left-0 top-10 w-[300px] rounded-[12px] border border-[#ebebeb] bg-white p-2 shadow-[0px_2px_2px_rgba(0,0,0,0.04),0px_8px_16px_-4px_rgba(0,0,0,0.08)]"
              >
                <div className="relative mb-2">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666666]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    name="navbar-area-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter localities…"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Filter localities"
                    className="h-8 w-full rounded-[6px] border border-[#ebebeb] bg-[#fafafa] pl-8 pr-2.5 text-[13px] text-[#171717] placeholder:text-[#737373] focus:border-[#171717] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0070f3]/20"
                  />
                </div>

                <ul className="max-h-[280px] space-y-0.5 overflow-y-auto overscroll-contain">
                  {filteredAreas.length === 0 ? (
                    <li className="px-2.5 py-4 text-center text-[13px] text-[#666666]">
                      No locality matched “{query}”.
                    </li>
                  ) : (
                    filteredAreas.map((item) => {
                      const isCurrent = item.slug === activeSlug;
                      return (
                        <li key={item.slug}>
                          <Link
                            href={`/${item.slug}`}
                            onClick={() => {
                              closeSwitcher();
                              trackLeadClick({
                                action: 'area_select',
                                areaSlug: item.slug,
                                source: 'navbar_switcher',
                                label: item.name,
                              });
                            }}
                            className={`flex items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] ${
                              isCurrent
                                ? 'bg-[#f2f2f2] font-medium text-[#171717]'
                                : 'text-[#4d4d4d] hover:bg-[#fafafa] hover:text-[#171717]'
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-[#171717]">
                                {item.name}
                              </span>
                              <span className="block truncate text-[11px] text-[#666666]">
                                {item.region}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#666666]">
                              {item.dealerCount}
                            </span>
                          </Link>
                        </li>
                      );
                    })
                  )}
                </ul>

                <div className="mt-2 border-t border-[#ebebeb] pt-2">
                  <Link
                    href="/#localities"
                    onClick={closeSwitcher}
                    className="flex items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[12px] font-medium text-[#0070f3] transition-colors hover:bg-[#fafafa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
                  >
                    <span>Browse all localities</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Desktop Nav Links + Compact Square CTA */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/#localities"
            className="rounded-full px-3 py-1.5 text-[14px] text-[#4d4d4d] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
          >
            Localities
          </Link>
          <Link
            href="/#how-it-works"
            className="rounded-full px-3 py-1.5 text-[14px] text-[#4d4d4d] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
          >
            How It Works
          </Link>

          <a
            href={onboardingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackLeadClick({
                action: 'list_agency',
                areaSlug: activeSlug || undefined,
                source: 'navbar_desktop',
              })
            }
            className="ml-2 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] bg-[#171717] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafafa]"
          >
            <span>List Your Agency</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href={onboardingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackLeadClick({
                action: 'list_agency',
                areaSlug: activeSlug || undefined,
                source: 'navbar_mobile',
              })
            }
            className="inline-flex h-9 shrink-0 items-center rounded-[6px] bg-[#171717] px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2"
          >
            List Agency
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#ebebeb] bg-white text-[#171717] transition-colors hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="panel-reveal max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-[#ebebeb] bg-white px-4 pb-6 pt-4 md:hidden"
        >
          <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#666666]">
            Select Locality
          </p>
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {areas.map((item) => {
              const isCurrent = item.slug === activeSlug;
              return (
                <li key={item.slug}>
                  <Link
                    href={`/${item.slug}`}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      trackLeadClick({
                        action: 'area_select',
                        areaSlug: item.slug,
                        source: 'navbar_mobile_drawer',
                        label: item.name,
                      });
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-[6px] border px-3 py-2 text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] ${
                      isCurrent
                        ? 'border-[#171717] bg-[#fafafa] font-medium text-[#171717]'
                        : 'border-[#ebebeb] bg-white text-[#171717] hover:bg-[#fafafa]'
                    }`}
                  >
                    <span className="truncate">{item.name}</span>
                    <span className="ml-2 shrink-0 font-mono text-[11px] tabular-nums text-[#666666]">
                      {item.dealerCount} dealers
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#ebebeb] pt-4">
            <Link
              href="/#localities"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[42px] items-center rounded-[6px] px-3 text-[14px] font-medium text-[#4d4d4d] hover:bg-[#fafafa] hover:text-[#171717]"
            >
              Browse All Localities
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[42px] items-center rounded-[6px] px-3 text-[14px] font-medium text-[#4d4d4d] hover:bg-[#fafafa] hover:text-[#171717]"
            >
              How It Works
            </Link>
            <a
              href={onboardingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setMobileMenuOpen(false);
                trackLeadClick({
                  action: 'list_agency',
                  areaSlug: activeSlug || undefined,
                  source: 'navbar_mobile_drawer',
                });
              }}
              className="mt-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[6px] bg-[#171717] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e]"
            >
              <span>List Your Agency on WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
