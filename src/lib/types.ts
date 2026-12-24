export type WebsiteType = 'dedicated_domain' | 'social_or_free_builder' | 'none';

export type DealerFilterTab = 'All' | 'WithPhone' | 'TopRated' | 'WithWebsite';

export type DealerSortOption = 'reviews' | 'rating' | 'sector' | 'name';

export interface DealerFaq {
  question: string;
  answer: string;
}

export interface Area {
  slug: string;
  name: string;
  region: string;
  city: string;
  pinCodes: string[];
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  coverageSummary: string;
  popularSubLocalities: string[];
  avgPriceLabel: string;
  metroCorridor: string;
  buyerTips: string[];
  faqs: DealerFaq[];
  coverageNote?: string;
  imagePath: string;
  imageAlt: string;
}

export interface Dealer {
  /** Dataset ID, e.g. "ROH-001" or "DWK-001" */
  id: string;
  areaSlug: string;
  agencyName: string;
  /** Exact sector/locality string from Google Maps dataset */
  sectorOrLocality: string;
  /** Normalized short label used for the sector dropdown & pill, e.g. "Sector 7" */
  sectorGroup: string;
  /** Phone formatted for display (null when not listed) */
  phoneDisplay: string | null;
  /** E.164 phone number, e.g. "+919213598295" (null when not listed) */
  phoneE164: string | null;
  hasPhone: boolean;
  /** True only for Indian 10-digit mobile numbers (+91[6-9]...) eligible for WhatsApp */
  isMobile: boolean;
  /** Digits-only WhatsApp number without "+", e.g. "919213598295" */
  whatsapp: string | null;
  address: string;
  website: string | null;
  websiteType: WebsiteType;
  hasDedicatedWebsite: boolean;
  rating: number | null;
  reviewCount: number | null;
  /** Clean Google Maps listing URL built from place_id */
  googleMapsUrl: string;
  placeId: string;
}

export interface AreaSummary {
  area: Area;
  dealerCount: number;
  withPhoneCount: number;
  withWebsiteCount: number;
  topRatedCount: number;
  totalReviews: number;
  avgRating: number | null;
}

export type LeadAction =
  | 'call'
  | 'whatsapp'
  | 'copy_phone'
  | 'copy_address'
  | 'copy_contact'
  | 'open_maps'
  | 'open_website'
  | 'expand_details'
  | 'list_agency'
  | 'area_select'
  | 'filter_change';

export interface LeadClickEvent {
  action: LeadAction;
  dealerId?: string;
  dealerName?: string;
  areaSlug?: string;
  source?: string;
  label?: string;
}
