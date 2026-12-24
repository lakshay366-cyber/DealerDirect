import Link from 'next/link';
import { ArrowUpRight, MapPin, MessageCircle } from 'lucide-react';
import { buildAgencyOnboardingUrl, SITE_CONFIG } from '@/lib/config';
import type { NavAreaItem } from '@/components/Navbar';

interface FooterProps {
  areas: NavAreaItem[];
}

const QUICK_SECTOR_LINKS = [
  { label: 'Rohini Sector 7', href: '/rohini?sector=Sector+7' },
  { label: 'Dwarka Sector 10', href: '/dwarka?sector=Sector+10' },
  { label: 'Noida Sector 62', href: '/noida?sector=Sector+62' },
  { label: 'Noida Sector 18', href: '/noida?sector=Sector+18' },
  { label: 'DLF Phase 1', href: '/gurugram?sector=DLF+Phase+1' },
  { label: 'Golf Course Rd (Sec 43)', href: '/gurugram?sector=Golf+Course+Rd+(Sec+43)' },
];

export function Footer({ areas }: FooterProps) {
  const onboardingUrl = buildAgencyOnboardingUrl();

  return (
    <footer className="navy-blueprint w-full border-t border-[#1e3a5f] bg-[#0b1f3a] text-white">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="32" height="32" rx="8" fill="#132C4F" />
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
                  className="font-display text-[17px] font-bold tracking-[-0.03em] text-white"
                >
                  {SITE_CONFIG.brandName}
                </span>
                <span className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#fbbf24]">
                  Delhi NCR Directory
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-slate-300">
              Commercial-grade local property dealer directory for Rohini, Dwarka, Noida &amp; Gurugram—direct phone numbers, WhatsApp chats, ratings, and Google Maps links on one page.
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-slate-400">
              Snapshot dated {SITE_CONFIG.datasetUpdatedLabel}. Always verify office hours, property title deeds, and RERA registration independently before transacting.
            </p>
          </div>

          {/* Localities & Popular Sectors */}
          <div className="md:col-span-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#fbbf24]">
              Localities
            </h2>
            <ul className="mt-4 space-y-2.5">
              {areas.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${item.slug}`}
                    className="group inline-flex items-center gap-2 rounded text-[14px] text-slate-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-200 group-hover:bg-[#1d4ed8]">
                      {item.dealerCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#fbbf24]">
              Top Sectors
            </h2>
            <ul className="mt-4 space-y-2">
              {QUICK_SECTOR_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 rounded text-[13px] text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <MapPin className="h-3 w-3 text-[#60a5fa]" aria-hidden="true" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Enterprise Onboarding Card */}
          <div className="md:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-[#132c4f]/90 p-5 shadow-lg">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#34d399]">
                For Agencies &amp; Builders
              </p>
              <h2 className="mt-1.5 font-display text-[17px] font-bold tracking-[-0.02em] text-white">
                Add or update your office listing
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                Reach high-intent local buyers searching Rohini, Dwarka, Noida &amp; Gurugram with direct phone &amp; WhatsApp buttons.
              </p>
              <a
                href={onboardingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#132c4f] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>List Your Agency</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_CONFIG.copyrightYear}{' '}
            <span translate="no" className="font-semibold text-white">
              {SITE_CONFIG.brandName}
            </span>
            . All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/#localities"
              className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              Localities
            </Link>
            <Link
              href="/#sectors"
              className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              Sectors
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              How It Works
            </Link>
            <Link
              href="/sitemap.xml"
              className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
