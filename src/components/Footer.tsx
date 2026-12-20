import Link from 'next/link';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { buildAgencyOnboardingUrl, SITE_CONFIG } from '@/lib/config';
import type { NavAreaItem } from '@/components/Navbar';

interface FooterProps {
  areas: NavAreaItem[];
}

export function Footer({ areas }: FooterProps) {
  const onboardingUrl = buildAgencyOnboardingUrl();

  return (
    <footer className="w-full border-t border-[#ebebeb] bg-[#fafafa]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-[6px] text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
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
                className="text-[15px] font-semibold tracking-[-0.025em]"
              >
                {SITE_CONFIG.brandName}
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-[#4d4d4d]">
              Fast, mobile-first directory of local property dealers in Rohini and Dwarka—call, WhatsApp, or open Google Maps with zero logins.
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-[#666666]">
              Data snapshot: {SITE_CONFIG.datasetUpdatedLabel}. Always verify office hours, property title deeds, and RERA credentials independently before transacting.
            </p>
          </div>

          {/* Localities Links */}
          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#666666]">
              Localities
            </h2>
            <ul className="mt-3 space-y-2.5">
              {areas.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${item.slug}`}
                    className="inline-flex items-center gap-2 rounded-[4px] text-[14px] text-[#4d4d4d] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
                  >
                    <span className="font-medium text-[#171717]">{item.name}</span>
                    <span className="font-mono text-[12px] tabular-nums text-[#666666]">
                      {item.dealerCount} dealers
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Directory + Onboarding CTA */}
          <div className="md:col-span-4">
            <div className="rounded-[12px] border border-[#ebebeb] bg-white p-5">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#171717]">
                Run a local property office?
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#4d4d4d]">
                Get listed on your locality page so buyers can call or WhatsApp your desk directly.
              </p>
              <a
                href={onboardingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-[#171717] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>List Your Agency</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal / Meta Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[#ebebeb] pt-6 text-[13px] text-[#666666] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_CONFIG.copyrightYear}{' '}
            <span translate="no">{SITE_CONFIG.brandName}</span>. Static local property directory.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/#localities"
              className="rounded-[4px] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              All Localities
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-[4px] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              How It Works
            </Link>
            <Link
              href="/sitemap.xml"
              className="rounded-[4px] transition-colors hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
            >
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
