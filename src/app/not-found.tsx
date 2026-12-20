import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { AREAS } from '@/data/areas';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#171717]">
        <MapPin className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#666666]">
        404 · Locality Not Found
      </p>
      <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.04em] text-[#171717] text-balance sm:text-[40px]">
        This directory page does not exist.
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#4d4d4d]">
        We organize dealers strictly by supported locality—there are no individual dealer sub-pages. Pick an active locality below.
      </p>

      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#171717] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#2e2e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Localities</span>
        </Link>
      </div>

      <div className="mt-10 grid w-full max-w-md grid-cols-1 gap-2.5 sm:grid-cols-2">
        {AREAS.map((area) => (
          <Link
            key={area.slug}
            href={`/${area.slug}`}
            className="group flex items-center justify-between gap-1 rounded-[8px] border border-[#ebebeb] bg-white px-3 py-2.5 text-[13px] font-medium text-[#171717] transition-colors hover:border-[#c8c8c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3]"
          >
            <span className="truncate">{area.name}</span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 text-[#666666] transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
