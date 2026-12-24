import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { AREAS } from '@/data/areas';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-[1240px] flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b1f3a] text-[#fbbf24] shadow-md">
        <MapPin className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-5 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1d4ed8]">
        404 · Locality Not Found
      </p>
      <h1 className="mt-2 font-display text-[32px] font-extrabold tracking-[-0.035em] text-[#0b1f3a] text-balance sm:text-[42px]">
        This directory page does not exist.
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#475569]">
        Dealers are organized strictly by supported locality—there are no individual dealer sub-pages. Select an active locality below.
      </p>

      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1d4ed8] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1e40af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Localities</span>
        </Link>
      </div>

      <div className="mt-10 grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
        {AREAS.map((area) => (
          <Link
            key={area.slug}
            href={`/${area.slug}`}
            className="group flex items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3.5 text-[14px] font-bold text-[#0b1f3a] shadow-xs transition-colors hover:border-[#1d4ed8] hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            <span className="truncate">{area.name}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#1d4ed8] transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
