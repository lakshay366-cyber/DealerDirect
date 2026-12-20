import type { LeadClickEvent } from '@/lib/types';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, unknown>
    ) => void;
    plausible?: (
      eventName: string,
      options?: { props?: Record<string, string | number | boolean> }
    ) => void;
  }
}

/**
 * Lightweight, zero-dependency click-tracking helper.
 * Automatically forwards lead actions to GTM (`dataLayer`), GA4 (`gtag`),
 * or Plausible if installed, and emits a DOM CustomEvent for custom listeners.
 */
export function trackLeadClick(event: LeadClickEvent): void {
  if (typeof window === 'undefined') {
    return;
  }

  const timestamp = Date.now();
  const payload = {
    event: 'directory_lead_click',
    action: event.action,
    dealer_id: event.dealerId ?? '',
    dealer_name: event.dealerName ?? '',
    area_slug: event.areaSlug ?? '',
    source: event.source ?? 'directory',
    label: event.label ?? '',
    timestamp,
  };

  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(payload);
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', `lead_${event.action}`, {
        dealer_id: event.dealerId,
        dealer_name: event.dealerName,
        area_slug: event.areaSlug,
        source: event.source ?? 'directory',
        label: event.label,
      });
    }

    if (typeof window.plausible === 'function') {
      window.plausible('Lead Click', {
        props: {
          action: event.action,
          area: event.areaSlug ?? 'home',
          dealer: event.dealerName ?? 'none',
          source: event.source ?? 'directory',
        },
      });
    }

    window.dispatchEvent(
      new CustomEvent('directory:lead_click', { detail: payload })
    );

    if (process.env.NODE_ENV === 'development') {
      console.info('[trackLeadClick]', payload);
    }
  } catch {
    // Analytics must never interrupt navigation or contact actions.
  }
}
