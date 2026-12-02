/**
 * ONMATCH Website Analytics & Visitor Tracking Service
 * (Local Development Mock Persistence)
 *
 * SECURITY & PRIVACY BOUNDARY:
 * - Stores anonymous events in browser localStorage strictly for Local Development.
 * - Does NOT collect PII, full IP addresses, passwords, tokens, or browser fingerprints.
 * - Excludes all /admin routes and all iframe / Live Preview contexts.
 * - Deduplicates rapid React StrictMode double-invocations.
 * - Local storage data is limited to this browser only and does NOT represent
 *   real production traffic.
 */

import { ProductEntity } from '../types/product';
import {
  AnalyticsDateRangePreset,
  AnalyticsEventType,
  AnalyticsGranularity,
  AnalyticsReport,
  AnalyticsSourceFilter,
  BrowserCategory,
  DeviceCategory,
  DistributionStat,
  ProductAnalyticsStat,
  TimeSeriesPoint,
  TopPageStat,
  VisitorAnalyticsEvent,
} from '../types/visitorAnalytics';

export const ANALYTICS_STORAGE_KEY = 'onmatch_analytics_events_v1';
export const ANALYTICS_CHANGED_EVENT = 'onmatch:analytics-changed';

const VISITOR_ID_KEY = 'onmatch_anon_visitor_id_v1';
const SESSION_STATE_KEY = 'onmatch_anon_session_v1';
const TRACKING_ENABLED_KEY = 'onmatch_analytics_enabled_v1';

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes inactivity timeout
const MAX_STORED_EVENTS = 1500;
const DEDUP_WINDOW_MS = 1200;

const VALID_EVENT_TYPES: ReadonlyArray<AnalyticsEventType> = [
  'page_view',
  'session_start',
  'product_view',
  'cta_click',
  'external_link_click',
  'store_click',
];

const VALID_DEVICES: ReadonlyArray<DeviceCategory> = ['desktop', 'tablet', 'mobile'];
const VALID_BROWSERS: ReadonlyArray<BrowserCategory> = [
  'chrome',
  'safari',
  'firefox',
  'edge',
  'other',
];

interface SessionState {
  sessionId: string;
  lastActivityMs: number;
}

export interface TrackVisitorEventInput {
  eventType: AnalyticsEventType;
  pagePath?: string;
  pageTitle?: string;
  productSlug?: string;
  targetUrl?: string;
  label?: string;
}

export interface AnalyticsQueryOptions {
  preset: AnalyticsDateRangePreset;
  customStart?: string; // YYYY-MM-DD
  customEnd?: string; // YYYY-MM-DD
  granularity: AnalyticsGranularity;
  sourceFilter: AnalyticsSourceFilter;
}

function createRandomToken(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function detectDeviceCategory(): DeviceCategory {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth || 1280;
  if (width <= 640) return 'mobile';
  if (width <= 1024) return 'tablet';
  return 'desktop';
}

function detectBrowserCategory(): BrowserCategory {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('edg/')) return 'edge';
  if (ua.includes('firefox/')) return 'firefox';
  if (ua.includes('chrome/') && !ua.includes('edg/')) return 'chrome';
  if (ua.includes('safari/') && !ua.includes('chrome/')) return 'safari';
  return 'other';
}

function readUtmParams(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
} {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source')?.trim() || undefined;
    const utmMedium = params.get('utm_medium')?.trim() || undefined;
    const utmCampaign = params.get('utm_campaign')?.trim() || undefined;
    return { utmSource, utmMedium, utmCampaign };
  } catch {
    return {};
  }
}

function getSafeReferrer(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'direct';
  try {
    const refUrl = new URL(document.referrer);
    if (typeof window !== 'undefined' && refUrl.origin === window.location.origin) {
      return 'internal';
    }
    return refUrl.hostname;
  } catch {
    return 'direct';
  }
}

function isValidEventRecord(item: unknown): item is VisitorAnalyticsEvent {
  if (!item || typeof item !== 'object') return false;
  const rec = item as Partial<VisitorAnalyticsEvent>;
  return (
    typeof rec.id === 'string' &&
    rec.id.trim().length > 0 &&
    typeof rec.eventType === 'string' &&
    VALID_EVENT_TYPES.includes(rec.eventType as AnalyticsEventType) &&
    typeof rec.timestamp === 'string' &&
    !Number.isNaN(Date.parse(rec.timestamp)) &&
    typeof rec.pagePath === 'string' &&
    typeof rec.sessionId === 'string' &&
    typeof rec.visitorId === 'string' &&
    typeof rec.deviceCategory === 'string' &&
    VALID_DEVICES.includes(rec.deviceCategory as DeviceCategory) &&
    typeof rec.browserCategory === 'string' &&
    VALID_BROWSERS.includes(rec.browserCategory as BrowserCategory)
  );
}

function dispatchAnalyticsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ANALYTICS_CHANGED_EVENT));
  }
}

function readStoredEvents(): VisitorAnalyticsEvent[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored analytics payload is not an array');
    }
    return parsed.filter(isValidEventRecord);
  } catch (err) {
    console.warn('[AnalyticsService] Corrupted analytics storage detected, resetting:', err);
    try {
      window.localStorage.removeItem(ANALYTICS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return [];
  }
}

function writeStoredEvents(events: VisitorAnalyticsEvent[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const trimmed =
      events.length > MAX_STORED_EVENTS
        ? events.slice(events.length - MAX_STORED_EVENTS)
        : events;
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(trimmed));
    dispatchAnalyticsChanged();
    return true;
  } catch (err) {
    console.warn('[AnalyticsService] Failed to persist analytics events:', err);
    return false;
  }
}

class AnalyticsService {
  private recentDedupMap = new Map<string, number>();

  isTrackingEnabled(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      const flag = window.localStorage.getItem(TRACKING_ENABLED_KEY);
      return flag !== 'false';
    } catch {
      return true;
    }
  }

  setTrackingEnabled(enabled: boolean): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(TRACKING_ENABLED_KEY, enabled ? 'true' : 'false');
      dispatchAnalyticsChanged();
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Central privacy & context guard:
   * - Never track inside Admin routes (/admin, /admin/*)
   * - Never track inside iframe / Live Preview contexts
   * - Never track when user opted out / tracking disabled
   */
  private canTrackCurrentContext(explicitPath?: string): boolean {
    if (typeof window === 'undefined') return false;
    if (!this.isTrackingEnabled()) return false;

    // Exclude iframe / LivePreviewFrame contexts
    try {
      if (window.self !== window.top) return false;
    } catch {
      return false;
    }

    const currentPath = explicitPath || window.location.pathname || '/';
    if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
      return false;
    }
    if (
      window.location.pathname === '/admin' ||
      window.location.pathname.startsWith('/admin/')
    ) {
      return false;
    }

    return true;
  }

  private getOrCreateVisitorId(): string {
    try {
      const existing = window.localStorage.getItem(VISITOR_ID_KEY);
      if (existing && existing.trim().length > 0) {
        return existing;
      }
      const next = createRandomToken('anon');
      window.localStorage.setItem(VISITOR_ID_KEY, next);
      return next;
    } catch {
      return createRandomToken('anon');
    }
  }

  private getOrCreateSession(nowMs: number): { sessionId: string; isNewSession: boolean } {
    try {
      const raw = window.localStorage.getItem(SESSION_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionState>;
        if (
          typeof parsed.sessionId === 'string' &&
          typeof parsed.lastActivityMs === 'number' &&
          nowMs - parsed.lastActivityMs <= SESSION_TIMEOUT_MS
        ) {
          const updated: SessionState = {
            sessionId: parsed.sessionId,
            lastActivityMs: nowMs,
          };
          window.localStorage.setItem(SESSION_STATE_KEY, JSON.stringify(updated));
          return { sessionId: parsed.sessionId, isNewSession: false };
        }
      }

      const fresh: SessionState = {
        sessionId: createRandomToken('sess'),
        lastActivityMs: nowMs,
      };
      window.localStorage.setItem(SESSION_STATE_KEY, JSON.stringify(fresh));
      return { sessionId: fresh.sessionId, isNewSession: true };
    } catch {
      return { sessionId: createRandomToken('sess'), isNewSession: true };
    }
  }

  private isDuplicateRecentEvent(dedupKey: string, nowMs: number): boolean {
    const lastSeen = this.recentDedupMap.get(dedupKey);
    if (lastSeen !== undefined && nowMs - lastSeen < DEDUP_WINDOW_MS) {
      return true;
    }
    this.recentDedupMap.set(dedupKey, nowMs);

    // Prune stale dedup entries periodically
    if (this.recentDedupMap.size > 100) {
      for (const [key, ts] of this.recentDedupMap.entries()) {
        if (nowMs - ts > DEDUP_WINDOW_MS * 3) {
          this.recentDedupMap.delete(key);
        }
      }
    }
    return false;
  }

  track(input: TrackVisitorEventInput): void {
    try {
      const pagePath = input.pagePath || window.location.pathname || '/';
      if (!this.canTrackCurrentContext(pagePath)) {
        return;
      }

      const nowMs = Date.now();
      const dedupKey = `${input.eventType}|${pagePath}|${input.productSlug || ''}|${input.targetUrl || ''}|${input.label || ''}`;
      if (this.isDuplicateRecentEvent(dedupKey, nowMs)) {
        return;
      }

      const visitorId = this.getOrCreateVisitorId();
      const { sessionId, isNewSession } = this.getOrCreateSession(nowMs);
      const utm = readUtmParams();
      const deviceCategory = detectDeviceCategory();
      const browserCategory = detectBrowserCategory();
      const referrer = getSafeReferrer();
      const pageTitle = input.pageTitle || document.title || pagePath;
      const timestamp = new Date(nowMs).toISOString();

      const stored = readStoredEvents();
      const batch: VisitorAnalyticsEvent[] = [];

      if (isNewSession && input.eventType !== 'session_start') {
        batch.push({
          id: createRandomToken('evt'),
          eventType: 'session_start',
          timestamp,
          pagePath,
          pageTitle,
          referrer,
          sessionId,
          visitorId,
          deviceCategory,
          browserCategory,
          ...utm,
          isDemo: false,
        });
      }

      batch.push({
        id: createRandomToken('evt'),
        eventType: input.eventType,
        timestamp,
        pagePath,
        pageTitle,
        referrer,
        sessionId,
        visitorId,
        deviceCategory,
        browserCategory,
        ...utm,
        productSlug: input.productSlug,
        targetUrl: input.targetUrl,
        label: input.label,
        isDemo: false,
      });

      writeStoredEvents([...stored, ...batch]);
    } catch {
      // Never allow analytics storage failures to break the Public Website
    }
  }

  trackPageView(pagePath: string, pageTitle: string, productSlug?: string): void {
    this.track({ eventType: 'page_view', pagePath, pageTitle, productSlug });
  }

  trackProductView(productSlug: string, productName: string): void {
    this.track({
      eventType: 'product_view',
      pagePath: `/products/${productSlug}`,
      pageTitle: `${productName} — ONMATCH`,
      productSlug,
      label: productName,
    });
  }

  trackCtaClick(label: string, productSlug?: string, targetUrl?: string): void {
    this.track({
      eventType: 'cta_click',
      productSlug,
      label,
      targetUrl,
    });
  }

  trackStoreClick(productSlug: string, platform: string, targetUrl: string): void {
    this.track({
      eventType: 'store_click',
      productSlug,
      label: platform,
      targetUrl,
    });
  }

  trackExternalLinkClick(label: string, targetUrl: string): void {
    this.track({
      eventType: 'external_link_click',
      label,
      targetUrl,
    });
  }

  getAllEvents(): VisitorAnalyticsEvent[] {
    return readStoredEvents();
  }

  /**
   * Seeds clearly labeled Demo events (isDemo: true) over the last 14 days
   * for testing charts and filters without mixing with real local events.
   */
  seedDemoAnalytics(products: ProductEntity[]): number {
    const existing = readStoredEvents();
    const withoutOldDemo = existing.filter((e) => !e.isDemo);

    const productList =
      products.length > 0
        ? products
        : [{ slug: 'car-match', name: 'CAR MATCH' } as ProductEntity];

    const demoEvents: VisitorAnalyticsEvent[] = [];
    const now = Date.now();
    const devices: DeviceCategory[] = ['desktop', 'desktop', 'mobile', 'mobile', 'tablet'];
    const browsers: BrowserCategory[] = ['chrome', 'safari', 'edge', 'firefox'];
    const referrers = ['direct', 'google.com', 'facebook.com', 'line.me', 'direct'];
    const utmSources = [undefined, 'facebook', 'google', 'line', undefined];

    for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
      const sessionsToday = 3 + (dayOffset % 4);
      for (let s = 0; s < sessionsToday; s++) {
        const visitorId = `demo_visitor_${((dayOffset * 3 + s) % 14) + 1}`;
        const sessionId = `demo_sess_${dayOffset}_${s}`;
        const baseTime =
          now - dayOffset * 24 * 60 * 60 * 1000 - (s * 2 + 1) * 60 * 60 * 1000;
        const deviceCategory = devices[(dayOffset + s) % devices.length];
        const browserCategory = browsers[(dayOffset + s) % browsers.length];
        const referrer = referrers[(dayOffset + s) % referrers.length];
        const utmSource = utmSources[(dayOffset + s) % utmSources.length];
        const prod = productList[(dayOffset + s) % productList.length];

        demoEvents.push({
          id: createRandomToken('demo'),
          eventType: 'session_start',
          timestamp: new Date(baseTime).toISOString(),
          pagePath: '/',
          pageTitle: 'ONMATCH — Connecting Possibilities',
          referrer,
          sessionId,
          visitorId,
          deviceCategory,
          browserCategory,
          utmSource,
          isDemo: true,
        });

        demoEvents.push({
          id: createRandomToken('demo'),
          eventType: 'page_view',
          timestamp: new Date(baseTime + 2000).toISOString(),
          pagePath: '/',
          pageTitle: 'ONMATCH — Connecting Possibilities',
          referrer,
          sessionId,
          visitorId,
          deviceCategory,
          browserCategory,
          utmSource,
          isDemo: true,
        });

        if ((dayOffset + s) % 3 !== 0) {
          demoEvents.push({
            id: createRandomToken('demo'),
            eventType: 'cta_click',
            timestamp: new Date(baseTime + 25000).toISOString(),
            pagePath: '/',
            pageTitle: 'ONMATCH — Connecting Possibilities',
            referrer: 'internal',
            sessionId,
            visitorId,
            deviceCategory,
            browserCategory,
            productSlug: prod.slug,
            label: 'Explore Products',
            isDemo: true,
          });

          demoEvents.push({
            id: createRandomToken('demo'),
            eventType: 'page_view',
            timestamp: new Date(baseTime + 35000).toISOString(),
            pagePath: `/products/${prod.slug}`,
            pageTitle: `${prod.name} — ONMATCH`,
            referrer: 'internal',
            sessionId,
            visitorId,
            deviceCategory,
            browserCategory,
            productSlug: prod.slug,
            isDemo: true,
          });

          demoEvents.push({
            id: createRandomToken('demo'),
            eventType: 'product_view',
            timestamp: new Date(baseTime + 36000).toISOString(),
            pagePath: `/products/${prod.slug}`,
            pageTitle: `${prod.name} — ONMATCH`,
            referrer: 'internal',
            sessionId,
            visitorId,
            deviceCategory,
            browserCategory,
            productSlug: prod.slug,
            label: prod.name,
            isDemo: true,
          });

          if ((dayOffset + s) % 2 === 0) {
            demoEvents.push({
              id: createRandomToken('demo'),
              eventType: 'store_click',
              timestamp: new Date(baseTime + 85000).toISOString(),
              pagePath: `/products/${prod.slug}`,
              pageTitle: `${prod.name} — ONMATCH`,
              referrer: 'internal',
              sessionId,
              visitorId,
              deviceCategory,
              browserCategory,
              productSlug: prod.slug,
              label: s % 2 === 0 ? 'apple_app_store' : 'google_play_store',
              isDemo: true,
            });
          }
        }

        if ((dayOffset + s) % 4 === 0) {
          demoEvents.push({
            id: createRandomToken('demo'),
            eventType: 'page_view',
            timestamp: new Date(baseTime + 110000).toISOString(),
            pagePath: '/contact',
            pageTitle: 'Contact Us — ONMATCH',
            referrer: 'internal',
            sessionId,
            visitorId,
            deviceCategory,
            browserCategory,
            isDemo: true,
          });
        }
      }
    }

    writeStoredEvents([...withoutOldDemo, ...demoEvents]);
    return demoEvents.length;
  }

  clearDemoAnalytics(): void {
    const remaining = readStoredEvents().filter((e) => !e.isDemo);
    writeStoredEvents(remaining);
  }

  clearAllAnalytics(): void {
    writeStoredEvents([]);
  }
}

function getDateBounds(options: AnalyticsQueryOptions): { startMs: number; endMs: number } {
  const now = new Date();
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  ).getTime();

  if (options.preset === 'today') {
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0
    ).getTime();
    return { startMs: startOfToday, endMs: endOfToday };
  }

  if (options.preset === 'custom' && options.customStart && options.customEnd) {
    const s = Date.parse(`${options.customStart}T00:00:00`);
    const e = Date.parse(`${options.customEnd}T23:59:59.999`);
    if (!Number.isNaN(s) && !Number.isNaN(e) && s <= e) {
      return { startMs: s, endMs: e };
    }
  }

  const days =
    options.preset === '90d' ? 90 : options.preset === '30d' ? 30 : 7;
  const startMs = endOfToday - days * 24 * 60 * 60 * 1000 + 1;
  return { startMs, endMs: endOfToday };
}

function getBucketKey(date: Date, granularity: AnalyticsGranularity): {
  key: string;
  label: string;
} {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  if (granularity === 'monthly') {
    return { key: `${y}-${m}`, label: `${m}/${y}` };
  }

  if (granularity === 'weekly') {
    const tmp = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayOfWeek = tmp.getDay();
    const diffToMonday = (dayOfWeek + 6) % 7;
    tmp.setDate(tmp.getDate() - diffToMonday);
    const wy = tmp.getFullYear();
    const wm = String(tmp.getMonth() + 1).padStart(2, '0');
    const wd = String(tmp.getDate()).padStart(2, '0');
    return { key: `${wy}-${wm}-${wd}`, label: `W ${wd}/${wm}` };
  }

  return { key: `${y}-${m}-${d}`, label: `${d}/${m}` };
}

export function computeAnalyticsReport(
  allEvents: VisitorAnalyticsEvent[],
  products: ProductEntity[],
  options: AnalyticsQueryOptions
): AnalyticsReport {
  const { startMs, endMs } = getDateBounds(options);

  const inDateRange = allEvents.filter((evt) => {
    const ts = Date.parse(evt.timestamp);
    return !Number.isNaN(ts) && ts >= startMs && ts <= endMs;
  });

  const liveEventsCount = inDateRange.filter((e) => !e.isDemo).length;
  const demoEventsCount = inDateRange.filter((e) => Boolean(e.isDemo)).length;

  const filtered = inDateRange.filter((e) => {
    if (options.sourceFilter === 'live') return !e.isDemo;
    if (options.sourceFilter === 'demo') return Boolean(e.isDemo);
    return true;
  });

  const pageViews = filtered.filter((e) => e.eventType === 'page_view');
  const productViews = filtered.filter((e) => e.eventType === 'product_view');
  const ctaClicks = filtered.filter((e) => e.eventType === 'cta_click');
  const storeClicks = filtered.filter((e) => e.eventType === 'store_click');
  const externalLinkClicks = filtered.filter(
    (e) => e.eventType === 'external_link_click'
  );

  const uniqueVisitorSet = new Set(filtered.map((e) => e.visitorId));
  const sessionMap = new Map<
    string,
    { minTs: number; maxTs: number; pageViewCount: number; interactionCount: number }
  >();

  filtered.forEach((evt) => {
    const ts = Date.parse(evt.timestamp);
    const current = sessionMap.get(evt.sessionId) || {
      minTs: ts,
      maxTs: ts,
      pageViewCount: 0,
      interactionCount: 0,
    };
    current.minTs = Math.min(current.minTs, ts);
    current.maxTs = Math.max(current.maxTs, ts);
    if (evt.eventType === 'page_view') current.pageViewCount += 1;
    if (
      evt.eventType === 'cta_click' ||
      evt.eventType === 'store_click' ||
      evt.eventType === 'external_link_click'
    ) {
      current.interactionCount += 1;
    }
    sessionMap.set(evt.sessionId, current);
  });

  const totalSessions = sessionMap.size;
  let totalDurationMs = 0;
  let bouncedSessions = 0;

  sessionMap.forEach((s) => {
    totalDurationMs += Math.max(0, s.maxTs - s.minTs);
    if (s.pageViewCount <= 1 && s.interactionCount === 0) {
      bouncedSessions += 1;
    }
  });

  const avgSessionDurationSec =
    totalSessions > 0 ? Math.round(totalDurationMs / totalSessions / 1000) : 0;
  const bounceRate =
    totalSessions >= 3 ? Math.round((bouncedSessions / totalSessions) * 100) : null;

  // Time Series
  const bucketMap = new Map<
    string,
    { label: string; pageViews: number; visitors: Set<string> }
  >();
  pageViews.forEach((evt) => {
    const { key, label } = getBucketKey(new Date(evt.timestamp), options.granularity);
    const bucket = bucketMap.get(key) || {
      label,
      pageViews: 0,
      visitors: new Set<string>(),
    };
    bucket.pageViews += 1;
    bucket.visitors.add(evt.visitorId);
    bucketMap.set(key, bucket);
  });

  const timeSeries: TimeSeriesPoint[] = Array.from(bucketMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucketKey, val]) => ({
      bucketKey,
      label: val.label,
      pageViews: val.pageViews,
      uniqueVisitors: val.visitors.size,
    }));

  // Top Pages
  const pageMap = new Map<
    string,
    { title: string; views: number; visitors: Set<string> }
  >();
  pageViews.forEach((evt) => {
    const rec = pageMap.get(evt.pagePath) || {
      title: evt.pageTitle || evt.pagePath,
      views: 0,
      visitors: new Set<string>(),
    };
    rec.views += 1;
    rec.visitors.add(evt.visitorId);
    if (evt.pageTitle) rec.title = evt.pageTitle;
    pageMap.set(evt.pagePath, rec);
  });

  const topPages: TopPageStat[] = Array.from(pageMap.entries())
    .map(([pagePath, val]) => ({
      pagePath,
      pageTitle: val.title,
      pageViews: val.views,
      uniqueVisitors: val.visitors.size,
      percentageOfTotal:
        pageViews.length > 0 ? Math.round((val.views / pageViews.length) * 100) : 0,
    }))
    .sort((a, b) => b.pageViews - a.pageViews);

  // Product Analytics (pulls canonical product names from Product Service)
  const productNameBySlug = new Map(products.map((p) => [p.slug, p.name]));
  const productStatsMap = new Map<
    string,
    { views: number; ctaClicks: number; storeClicks: number }
  >();

  products.forEach((p) => {
    productStatsMap.set(p.slug, { views: 0, ctaClicks: 0, storeClicks: 0 });
  });

  productViews.forEach((evt) => {
    if (!evt.productSlug) return;
    const rec = productStatsMap.get(evt.productSlug) || {
      views: 0,
      ctaClicks: 0,
      storeClicks: 0,
    };
    rec.views += 1;
    productStatsMap.set(evt.productSlug, rec);
  });

  ctaClicks.forEach((evt) => {
    if (!evt.productSlug || evt.productSlug === 'corporate') return;
    const rec = productStatsMap.get(evt.productSlug) || {
      views: 0,
      ctaClicks: 0,
      storeClicks: 0,
    };
    rec.ctaClicks += 1;
    productStatsMap.set(evt.productSlug, rec);
  });

  storeClicks.forEach((evt) => {
    if (!evt.productSlug) return;
    const rec = productStatsMap.get(evt.productSlug) || {
      views: 0,
      ctaClicks: 0,
      storeClicks: 0,
    };
    rec.storeClicks += 1;
    productStatsMap.set(evt.productSlug, rec);
  });

  const maxProdViews = Math.max(
    1,
    ...Array.from(productStatsMap.values()).map((v) => v.views)
  );

  const productAnalytics: ProductAnalyticsStat[] = Array.from(productStatsMap.entries())
    .map(([slug, val]) => ({
      productSlug: slug,
      productName: productNameBySlug.get(slug) || slug.toUpperCase(),
      productViews: val.views,
      ctaClicks: val.ctaClicks,
      storeClicks: val.storeClicks,
      relativePopularity: Math.round((val.views / maxProdViews) * 100),
    }))
    .sort((a, b) => b.productViews - a.productViews || b.storeClicks - a.storeClicks);

  // Device Distribution (by unique sessions or page views)
  const deviceCounts = new Map<DeviceCategory, number>([
    ['desktop', 0],
    ['tablet', 0],
    ['mobile', 0],
  ]);
  const seenSessionDevice = new Set<string>();
  filtered.forEach((evt) => {
    if (seenSessionDevice.has(evt.sessionId)) return;
    seenSessionDevice.add(evt.sessionId);
    deviceCounts.set(evt.deviceCategory, (deviceCounts.get(evt.deviceCategory) || 0) + 1);
  });

  const deviceTotal = Math.max(1, seenSessionDevice.size);
  const deviceDistribution: DistributionStat[] = (
    ['desktop', 'mobile', 'tablet'] as DeviceCategory[]
  ).map((dev) => {
    const count = deviceCounts.get(dev) || 0;
    return {
      label: dev === 'desktop' ? 'Desktop' : dev === 'mobile' ? 'Mobile' : 'Tablet',
      count,
      percentage: seenSessionDevice.size > 0 ? Math.round((count / deviceTotal) * 100) : 0,
    };
  });

  // Traffic Sources (first event per session)
  const sourceCounts = new Map<string, number>();
  const seenSessionSource = new Set<string>();
  filtered.forEach((evt) => {
    if (seenSessionSource.has(evt.sessionId)) return;
    seenSessionSource.add(evt.sessionId);
    const sourceLabel = evt.utmSource
      ? `UTM: ${evt.utmSource}`
      : evt.referrer && evt.referrer !== 'internal' && evt.referrer !== 'direct'
        ? evt.referrer
        : 'Direct';
    sourceCounts.set(sourceLabel, (sourceCounts.get(sourceLabel) || 0) + 1);
  });

  const sourceTotal = Math.max(1, seenSessionSource.size);
  const trafficSources: DistributionStat[] = Array.from(sourceCounts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: Math.round((count / sourceTotal) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    overview: {
      totalPageViews: pageViews.length,
      uniqueVisitors: uniqueVisitorSet.size,
      totalSessions,
      avgSessionDurationSec,
      bounceRate,
      ctaClicks: ctaClicks.length,
      productPageViews: productViews.length,
      storeClicks: storeClicks.length,
      externalLinkClicks: externalLinkClicks.length,
    },
    timeSeries,
    topPages,
    productAnalytics,
    deviceDistribution,
    trafficSources,
    totalEventsInRange: filtered.length,
    liveEventsCount,
    demoEventsCount,
  };
}

export const analyticsService = new AnalyticsService();
