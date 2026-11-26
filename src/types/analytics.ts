/**
 * ONMATCH Analytics Event & DataLayer Schema
 * Complies with ONMATCH_ANALYTICS_TRACKING_PLAN.md
 */

export interface BasePageContext {
  page_type: 'corporate_landing' | 'product_page' | 'contact_page' | string;
  product_slug?: string;
  page_title: string;
  page_location: string;
  page_path: string;
}

export interface PageViewEvent {
  event: 'page_view';
  page: BasePageContext;
}

export interface ProductViewEvent {
  event: 'product_view';
  product_slug: string;
  product_name: string;
  source_section?: string;
}

export interface ProductCtaClickEvent {
  event: 'product_cta_click';
  product_slug: string;
  cta_name: string;
  cta_location: 'hero' | 'navigation' | 'footer' | 'features';
  button_text: string;
}

export interface StoreClickEvent {
  event: 'store_click';
  product_slug: string;
  store_platform: 'apple_app_store' | 'google_play_store';
  badge_location: 'hero' | 'footer' | 'download_section';
  target_url: string;
}

export interface ContactClickEvent {
  event: 'contact_click';
  source_page: string;
  product_slug?: string;
  link_location: 'navbar' | 'footer' | 'drawer';
}

export interface FormSubmitEvent {
  event: 'form_submit';
  form_id: string;
  form_type: 'contact_inquiry';
  product_slug: string;
  status: 'success' | 'failure';
}

export type OnmatchAnalyticsEvent =
  | PageViewEvent
  | ProductViewEvent
  | ProductCtaClickEvent
  | StoreClickEvent
  | ContactClickEvent
  | FormSubmitEvent;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}
