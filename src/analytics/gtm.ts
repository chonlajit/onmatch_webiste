import { OnmatchAnalyticsEvent } from '../types/analytics';
import { analyticsService } from '../services/analyticsService';

/**
 * Dispatch an analytics event to GTM / GA4 dataLayer
 * Ensures safe execution and zero-PII transmission.
 */
export function trackEvent(eventPayload: OnmatchAnalyticsEvent): void {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(eventPayload as unknown as Record<string, unknown>);

  // In development, log the event for verification
  if (import.meta.env?.DEV) {
    console.log('[Analytics / DataLayer Dispatch]:', eventPayload);
  }
}

export function trackPageView(pageType: string, title: string, productSlug?: string): void {
  const pagePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  trackEvent({
    event: 'page_view',
    page: {
      page_type: pageType,
      product_slug: productSlug,
      page_title: title,
      page_location: typeof window !== 'undefined' ? window.location.href : '',
      page_path: pagePath,
    },
  });
  analyticsService.trackPageView(pagePath, title, productSlug);
}

export function trackProductView(productSlug: string, productName: string, sourceSection?: string): void {
  trackEvent({
    event: 'product_view',
    product_slug: productSlug,
    product_name: productName,
    source_section: sourceSection,
  });
  analyticsService.trackPageView(`/products/${productSlug}`, `${productName} — ONMATCH`, productSlug);
  analyticsService.trackProductView(productSlug, productName);
}

export function trackStoreClick(
  productSlug: string,
  platform: 'apple_app_store' | 'google_play_store',
  location: 'hero' | 'footer' | 'download_section',
  url: string
): void {
  trackEvent({
    event: 'store_click',
    product_slug: productSlug,
    store_platform: platform,
    badge_location: location,
    target_url: url,
  });
  analyticsService.trackStoreClick(productSlug, platform, url);
}

export function trackCtaClick(
  productSlug: string,
  ctaName: string,
  location: 'hero' | 'navigation' | 'footer' | 'features',
  buttonText: string
): void {
  trackEvent({
    event: 'product_cta_click',
    product_slug: productSlug,
    cta_name: ctaName,
    cta_location: location,
    button_text: buttonText,
  });
  analyticsService.trackCtaClick(buttonText || ctaName, productSlug);
}

export function trackContactClick(
  sourcePage: string,
  location: 'navbar' | 'footer' | 'drawer',
  productSlug?: string
): void {
  trackEvent({
    event: 'contact_click',
    source_page: sourcePage,
    link_location: location,
    product_slug: productSlug,
  });
  analyticsService.trackCtaClick(`contact_${location}`, productSlug, '/contact');
}
