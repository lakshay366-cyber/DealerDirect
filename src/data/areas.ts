import type { Area } from '@/lib/types';

export const AREAS: Area[] = [
  {
    slug: 'rohini',
    name: 'Rohini',
    region: 'North West Delhi',
    city: 'New Delhi',
    pinCodes: ['110085', '110089', '110086'],
    shortDescription:
      'Local property dealers across Sectors 1–25, Prashant Vihar, Vijay Vihar, Rithala, Budh Vihar, Begumpur, and Deep Vihar.',
    seoTitle: 'Property Dealers in Rohini, Delhi — Direct Call, WhatsApp & Maps',
    seoDescription:
      'Browse 137 real local property dealers in Rohini, Delhi with phone numbers, WhatsApp links, addresses, Google ratings, and review counts across Sectors 1–25.',
    coverageSummary:
      'Sectors 1–25, Prashant Vihar, Vijay Vihar, Rithala, Budh Vihar, Begumpur & Deep Vihar',
    popularSubLocalities: [
      'Sector 1',
      'Sector 3',
      'Sector 7',
      'Sector 8',
      'Sector 9',
      'Sector 11',
      'Sector 13',
      'Prashant Vihar (Sec 14)',
      'Sector 16',
      'Sector 24',
      'Sector 25',
    ],
    avgPriceLabel: '₹65 L – ₹3.8 Cr',
    metroCorridor: 'Red & Yellow Line',
    buyerTips: [
      'Filter by your exact sector above and compare agencies with strong review volume alongside rating before calling.',
      'Check live office hours on Google Maps before visiting—some local offices stay closed on Tuesdays or Sundays.',
      'Always verify property ownership chain, freehold status, and agent credentials independently before paying token money.',
    ],
    faqs: [
      {
        question: 'Which Rohini sectors are covered in this directory?',
        answer:
          'Listings cover Rohini Sectors 1–25 plus Prashant Vihar, Vijay Vihar, Rithala, Budh Vihar, Begumpur, and Deep Vihar. No distinct headquartered listings surfaced for Sectors 10, 12, or 19 in this Google Maps snapshot.',
      },
      {
        question: 'Why do some Rohini listings omit a WhatsApp button?',
        answer:
          'Listings without a phone number or using a Delhi 011 landline cannot open a WhatsApp chat directly. Use Call (for landlines) or Google Maps Directions to reach those offices.',
      },
      {
        question: 'What commission do property dealers in Rohini typically charge?',
        answer:
          'Standard local norms are typically 1% of the sale value on resale deals and 1 month’s rent on residential leases—confirm exact fees directly with the dealer before site visits.',
      },
    ],
    coverageNote:
      'Excludes permanently and temporarily closed listings. Sectors 10, 12, and 19 had no distinct headquartered listings surfaced in this Google Maps snapshot.',
    imagePath: '/images/locality-rohini.svg',
    imageAlt: 'Illustrated skyline of Rohini residential builder floors, parks, and Red Line metro corridor',
  },
  {
    slug: 'dwarka',
    name: 'Dwarka',
    region: 'South West Delhi',
    city: 'New Delhi',
    pinCodes: ['110075', '110077', '110078', '110059'],
    shortDescription:
      'Local property dealers across Sectors 1–23, Dwarka Mor, Pochanpur, and Manglapuri with direct phone, WhatsApp, and Maps links.',
    seoTitle: 'Property Dealers in Dwarka, Delhi — Direct Call, WhatsApp & Maps',
    seoDescription:
      'Browse 99 real local property dealers in Dwarka, Delhi with phone numbers, WhatsApp links, addresses, Google ratings, and review counts across Sectors 1–23 and Dwarka Mor.',
    coverageSummary:
      'Sectors 1–23, Dwarka Mor, Pochanpur & Manglapuri',
    popularSubLocalities: [
      'Sector 3',
      'Sector 4',
      'Sector 6',
      'Sector 7',
      'Sector 10',
      'Sector 12',
      'Sector 13',
      'Sector 19',
      'Sector 22',
      'Sector 23',
      'Dwarka Mor',
    ],
    avgPriceLabel: '₹95 L – ₹5.2 Cr',
    metroCorridor: 'Blue & Airport Express Line',
    buyerTips: [
      'Use the Sector filter to narrow down to CGHS society pockets near your preferred Dwarka metro station.',
      'Check live hours and reviews on Google Maps directly from each card before scheduling in-person society visits.',
      'Verify society dues, parking allotment, and agent credentials independently before executing any agreement.',
    ],
    faqs: [
      {
        question: 'Which Dwarka sectors are covered in this directory?',
        answer:
          'Listings cover Dwarka Sectors 1–23 along with Pochanpur, Manglapuri, and Dwarka Mor. No distinct headquartered listings surfaced for Sectors 2, 9, 15, or 21 in this Google Maps snapshot.',
      },
      {
        question: 'How are Dwarka dealers sorted by default?',
        answer:
          'By default, agencies are ordered by Google review count (with rating as tiebreaker) so well-reviewed local offices appear first. You can re-sort by Highest Rated, Sector, or Name.',
      },
      {
        question: 'Can I contact multiple Dwarka agencies without creating an account?',
        answer:
          'Yes. Call, WhatsApp, copy numbers, view addresses, or open Google Maps directly from any card on this page—no signup or callback forms required.',
      },
    ],
    coverageNote:
      'Excludes permanently and temporarily closed listings. Sectors 2, 9, 15, and 21 had no distinct headquartered listings surfaced in this Google Maps snapshot.',
    imagePath: '/images/locality-dwarka.svg',
    imageAlt: 'Illustrated skyline of Dwarka high-rise residential societies, green parks, and Blue Line metro corridor',
  },
];

export const AREA_MAP: ReadonlyMap<string, Area> = new Map(
  AREAS.map((area) => [area.slug, area])
);

export function getAreaBySlug(slug: string): Area | undefined {
  return AREA_MAP.get(slug);
}

export function getAllAreaSlugs(): string[] {
  return AREAS.map((area) => area.slug);
}

export function getAreaRegions(): string[] {
  return Array.from(new Set(AREAS.map((area) => area.region)));
}
