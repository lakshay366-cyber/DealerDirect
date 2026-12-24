'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Menu,
  MessageCircle,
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
    <header className="sticky top-0 z-40 w-full border-b border-[#e2e8f0] bg-white/95 shadow-[0px_1px_8px_rgba(11,31,58,0.05)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand Logo & Locality Switcher */}
        <div className="flex min-w-0 items-center gap-3.5">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
            onClick={() => {
              closeSwitcher();
              setMobileMenuOpen(false);
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0 shadow-sm rounded-[8px]"
            >
              <rect width="32" height="32" rx="8" fill="#0B1F3A" />
              <path
                d="M7.5 15L16 8L24.5 15V23.5C24.5 24.0523 24.0523 24.5 23.5 24.5H8.5C7.94772 24.5 7.5 24.0523 7.5 23.5V15Z"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M13 24.5V17.5H19V24.5"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect x="20" y="9" width="2.5" height="4" rx="0.5" fill="#3B82F6" />
            </svg>
            <span className="flex flex-col leading-none">
              <span
                translate="no"
                className="font-display text-[17px] font-bold tracking-[-0.03em] text-[#0b1f3a]"
              >
                {SITE_CONFIG.brandName}
              </span>
              <span className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#1d4ed8]">
                Delhi NCR
              </span>
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-[#e2e8f0] md:block"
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
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 text-[13px] font-semibold text-[#0b1f3a] transition-colors hover:border-[#1d4ed8]/40 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
              <span className="max-w-[150px] truncate">
                {activeArea ? activeArea.name : 'Select Locality'}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#64748b] transition-transform duration-150 ${
                  switcherOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {switcherOpen && (
              <div
                role="dialog"
                aria-label="Locality switcher"
                className="panel-reveal absolute left-0 top-11 w-[310px] rounded-xl border border-[#e2e8f0] bg-white p-2.5 shadow-[0px_10px_30px_-10px_rgba(11,31,58,0.22),0px_2px_6px_rgba(11,31,58,0.06)]"
              >
                <div className="relative mb-2">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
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
                    className="h-9 w-full rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pl-8 pr-2.5 text-[13px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/20"
                  />
                </div>

                <ul className="max-h-[280px] space-y-1 overflow-y-auto overscroll-contain">
                  {filteredAreas.length === 0 ? (
                    <li className="px-2.5 py-4 text-center text-[13px] text-[#64748b]">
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
                            className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] ${
                              isCurrent
                                ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8]'
                                : 'text-[#334155] hover:bg-[#f8fafc] hover:text-[#0b1f3a]'
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-[#0b1f3a]">
                                {item.name}
                              </span>
                              <span className="block truncate text-[11px] text-[#64748b]">
                                {item.region}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                                isCurrent
                                  ? 'bg-[#1d4ed8] text-white'
                                  : 'bg-[#eef2f8] text-[#0b1f3a]'
                              }`}
                            >
                              {item.dealerCount}
                            </span>
                          </Link>
                        </li>
                      );
                    })
                  )}
                </ul>

                <div className="mt-2 border-t border-[#e2e8f0] pt-2">
                  <Link
                    href="/#localities"
                    onClick={closeSwitcher}
                    className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#1d4ed8] transition-colors hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  >
                    <span>Explore all localities</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Desktop Nav Links + Commercial WhatsApp CTA */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {areas.map((item) => {
            const isCurrent = item.slug === activeSlug;
            return (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className={`rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] lg:px-3 lg:text-[14px] ${
                  isCurrent
                    ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8]'
                    : 'text-[#334155] hover:bg-[#f1f5f9] hover:text-[#0b1f3a]'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
          <Link
            href="/#sectors"
            className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-[#334155] transition-colors hover:bg-[#f1f5f9] hover:text-[#0b1f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] lg:inline-flex"
          >
            Sectors
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-[#334155] transition-colors hover:bg-[#f1f5f9] hover:text-[#0b1f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] xl:inline-flex"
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
            className="ml-3 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#059669] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>List Your Agency</span>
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
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#059669] px-3 text-[12px] font-semibold text-white shadow-sm transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>List Agency</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#0b1f3a] transition-colors hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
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
          className="panel-reveal max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-[#e2e8f0] bg-white px-4 pb-6 pt-4 shadow-lg md:hidden"
        >
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
            Active Localities
          </p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                    className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] ${
                      isCurrent
                        ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#0b1f3a] hover:border-[#1d4ed8]/40'
                    }`}
                  >
                    <span className="truncate">{item.name}</span>
                    <span className="ml-2 shrink-0 rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-[#0b1f3a] shadow-xs">
                      {item.dealerCount} dealers
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-col gap-1 border-t border-[#e2e8f0] pt-4">
            <Link
              href="/#sectors"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-[14px] font-medium text-[#334155] hover:bg-[#f8fafc] hover:text-[#0b1f3a]"
            >
              Browse by Sector
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[42px] items-center rounded-lg px-3 text-[14px] font-medium text-[#334155] hover:bg-[#f8fafc] hover:text-[#0b1f3a]"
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
              className="mt-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#047857]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>List Your Agency on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
