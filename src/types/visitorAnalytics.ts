/**
 * ONMATCH Website Analytics & Visitor Tracking Data Model
 *
 * Privacy-first, zero-PII event schema designed for Local Development Mock
 * Storage and seamless migration to an approved Backend / Analytics API.
 */

export type AnalyticsEventType =
  | 'page_view'
  | 'session_start'
  | 'product_view'
  | 'cta_click'
  | 'external_link_click'
  | 'store_click';

export type DeviceCategory = 'desktop' | 'tablet' | 'mobile';

export type BrowserCategory = 'chrome' | 'safari' | 'firefox' | 'edge' | 'other';

export type AnalyticsDateRangePreset = 'today' | '7d' | '30d' | '90d' | 'custom';

export type AnalyticsGranularity = 'daily' | 'weekly' | 'monthly';

export type AnalyticsSourceFilter = 'all' | 'live' | 'demo';

export interface VisitorAnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  timestamp: string; // ISO 8601
  pagePath: string;
  pageTitle: string;
  referrer: string;
  sessionId: string;
  visitorId: string; // Anonymous non-PII random ID
  deviceCategory: DeviceCategory;
  browserCategory: BrowserCategory;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  productSlug?: string;
  targetUrl?: string;
  label?: string;
  /** Strictly distinguishes seeded demo records from local browser tracking events */
  isDemo?: boolean;
}

export interface AnalyticsOverviewMetrics {
  totalPageViews: number;
  uniqueVisitors: number;
  totalSessions: number;
  avgSessionDurationSec: number;
  /** Null when there are insufficient sessions (< 3) to compute a meaningful bounce rate */
  bounceRate: number | null;
  ctaClicks: number;
  productPageViews: number;
  storeClicks: number;
  iosStoreClicks: number;
  androidStoreClicks: number;
  externalLinkClicks: number;
}

export interface TimeSeriesPoint {
  bucketKey: string;
  label: string;
  pageViews: number;
  uniqueVisitors: number;
}

export interface TopPageStat {
  pagePath: string;
  pageTitle: string;
  pageViews: number;
  uniqueVisitors: number;
  percentageOfTotal: number;
}

export interface ProductAnalyticsStat {
  productSlug: string;
  productName: string;
  productViews: number;
  ctaClicks: number;
  storeClicks: number;
  iosStoreClicks: number;
  androidStoreClicks: number;
  relativePopularity: number; // 0-100 percentage of max product views
}

export interface DistributionStat {
  label: string;
  count: number;
  percentage: number;
}

export interface AnalyticsReport {
  overview: AnalyticsOverviewMetrics;
  timeSeries: TimeSeriesPoint[];
  topPages: TopPageStat[];
  productAnalytics: ProductAnalyticsStat[];
  deviceDistribution: DistributionStat[];
  trafficSources: DistributionStat[];
  totalEventsInRange: number;
  liveEventsCount: number;
  demoEventsCount: number;
}
