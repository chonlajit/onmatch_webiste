# ONMATCH Ecosystem — Analytics Tracking Plan
**Document ID:** `ONMATCH-TRK-001`  
**Status:** `Approved Tracking Specification`  
**Version:** `1.0.0`  
**Target Platform:** Google Analytics 4 (GA4) via Google Tag Manager (GTM)  
**Scope:** ONMATCH Corporate Website, CAR MATCH, JOB MATCH, HOME MATCH, and Future Product Verticals  
**Author:** Senior Analytics Architect & Frontend Architect  
**Effective Date:** 2026-11-17  
**Execution Target:** Weeks 4–6 Implementation Cycle  

---

## 1. Executive Summary & Purpose

This Tracking Plan defines the official event measurement architecture for the ONMATCH website ecosystem. It standardizes:
1. **Universal Client DataLayer:** Decouples presentation components from analytics scripts.
2. **Standardized Event Taxonomy:** Codifies 6 primary business events across Corporate and Product verticals.
3. **Product-Level Dimension Filtering:** Enables granular segmentation via `product_slug` and `page_type`.
4. **Privacy-First Tracking:** Embeds Google Consent Mode v2 and a strict Zero-PII payload policy.

---

## 2. Architecture & DataLayer Implementation Standard

### 2.1 Technology Stack
* **Container:** Google Tag Manager (GTM) Web Container.
* **Measurement Engine:** Google Analytics 4 (GA4).
* **Consent Management:** Google Consent Mode v2 with custom Cookie Banner component.

### 2.2 Client-Side DataLayer Helper (`analytics.ts`)
To ensure bulletproof implementation, frontend engineers will use a centralized typed analytics helper utility rather than manually writing `dataLayer.push` in components:

```typescript
// Proposed Client-side Analytics Dispatcher Standard (Week 4–6)
export interface EventPayload {
  event: 'page_view' | 'product_view' | 'product_cta_click' | 'store_click' | 'contact_click' | 'form_submit';
  [key: string]: any;
}

export function trackEvent(payload: EventPayload): void {
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({
      ...payload,
      timestamp: new Date().toISOString()
    });
  }
}
```

---

## 3. Parameter Dictionary

All event parameters must adhere to standard snake_case naming conventions and standardized allowed values:

| Parameter Name | Data Type | Example Values | Description |
| :--- | :--- | :--- | :--- |
| `page_type` | `string` | `corporate_landing`, `product_page`, `legal_page` | High-level categorization of the page template. |
| `product_slug` | `string` | `corporate`, `job-match`, `car-match`, `home-match` | Identifier of the specific product vertical being viewed or interacted with. |
| `product_category`| `string` | `portal`, `recruitment`, `automotive`, `real_estate` | The industry vertical of the product. |
| `cta_name` | `string` | `features_btn`, `explore_products_btn`, `know_onmatch_btn` | Machine-readable identifier of the clicked CTA button. |
| `cta_location` | `string` | `hero_banner`, `product_card`, `footer`, `navbar` | Section where the click occurred. |
| `button_text` | `string` | `"Features ↗"`, `"Our Products ↗"`, `"สำรวจ CAR MATCH →"` | Human-readable label of the button. |
| `store_platform` | `string` | `app_store`, `google_play` | The target mobile operating system of the store badge. |
| `badge_location` | `string` | `hero_banner`, `why_and_download` | Position of the download badge on the page. |
| `source_page` | `string` | `corporate_landing`, `job-match`, `car-match` | Page where an interaction originated. |
| `link_location` | `string` | `navbar`, `footer`, `body_content` | Location of the link clicked. |
| `form_id` | `string` | `contact_inquiry_form` | Identifier of the submitted form. |
| `form_type` | `string` | `general_contact`, `partnership_inquiry` | Functional purpose of the form. |
| `form_status` | `string` | `success`, `failure` | Result status of the form submission. *(Zero PII allowed)*. |

---

## 4. Custom Event Taxonomy & Payload Specifications

### 4.1 Event: `page_view`
Dispatched automatically upon initial document load and upon completing single-page client-side route transitions.

```javascript
window.dataLayer.push({
  event: 'page_view',
  page_type: 'product_page',
  product_slug: 'car-match',
  page_title: 'CAR MATCH — Matching with Digital Showroom',
  page_location: window.location.href,
  page_path: window.location.pathname
});
```

---

### 4.2 Event: `product_view`
Dispatched when an individual product page is accessed, or when a product teaser section comes into active view on the corporate landing page (via Intersection Observer).

```javascript
window.dataLayer.push({
  event: 'product_view',
  product_slug: 'job-match',
  product_category: 'recruitment',
  source_section: 'corporate_product_cards' // or 'direct_navigation'
});
```

---

### 4.3 Event: `product_cta_click`
Dispatched whenever a user clicks a primary or secondary call-to-action button related to product exploration.

```javascript
window.dataLayer.push({
  event: 'product_cta_click',
  product_slug: 'car-match',
  cta_name: 'features_btn',
  cta_location: 'hero_banner',
  button_text: 'Features ↗'
});
```

---

### 4.4 Event: `store_click`
*Primary Conversion Action:* Dispatched when a user clicks an App Store or Google Play Store download badge.

```javascript
window.dataLayer.push({
  event: 'store_click',
  product_slug: 'job-match',
  store_platform: 'google_play', // or 'app_store'
  badge_location: 'why_and_download'
});
```

---

### 4.5 Event: `contact_click`
Dispatched when a user engages with the contact triggers across navigation or footer.

```javascript
window.dataLayer.push({
  event: 'contact_click',
  source_page: 'corporate_landing',
  product_slug: 'corporate',
  link_location: 'navbar', // 'navbar' | 'footer'
  button_text: 'Contact us .'
});
```

---

### 4.6 Event: `form_submit`
*Lead Conversion Action:* Dispatched ONLY upon successful validation and backend storage of an inquiry form.

> [!CAUTION]
> **Zero-PII Compliance Rule:** Do NOT include user's name, email, company name, or message text in the DataLayer. Doing so violates PDPA and GA4 policies.

```javascript
window.dataLayer.push({
  event: 'form_submit',
  form_id: 'contact_inquiry_form',
  form_type: 'general_contact',
  product_slug: 'corporate',
  form_status: 'success'
});
```

---

## 5. Event Trigger Matrix Across Pages

| Page Target | Component & Layer Reference | Trigger Action | Dispatched Event | Key Payload Injected |
| :--- | :--- | :--- | :--- | :--- |
| **All Pages** | Root Document Mount | Route change completed | `page_view` | `page_type`, `product_slug` |
| **Corporate (`2:2`)**| Navbar Contact (`104:547`) | Click button | `contact_click` | `link_location: navbar` |
| **Corporate (`2:2`)**| Hero Explore (`97:42`) | Click button | `product_cta_click`| `cta_name: explore_products` |
| **Corporate (`2:2`)**| Teaser Cards (`114:775`) | Click "สำรวจ JOB MATCH →" | `product_view` | `product_slug: job-match` |
| **Corporate (`2:2`)**| Teaser Cards (`114:775`) | Click "สำรวจ CAR MATCH →" | `product_view` | `product_slug: car-match` |
| **Corporate (`2:2`)**| Contact Send Button (`83:62`)| API returns 200 OK | `form_submit` | `status: success` |
| **Corporate (`2:2`)**| Footer Links (`83:70`) | Click "ติดต่อเรา" | `contact_click` | `link_location: footer` |
| **CAR MATCH (`223:405`)**| Hero Banner CTA (`223:446`) | Click "Features ↗" | `product_cta_click`| `product_slug: car-match` |
| **CAR MATCH (`223:405`)**| Google Play Badge (`223:512`)| Click badge | `store_click` | `store_platform: google_play` |
| **CAR MATCH (`223:405`)**| App Store Badge (`223:521`) | Click badge | `store_click` | `store_platform: app_store` |
| **JOB MATCH (`114:809`)**| Hero Banner CTA (`118:861`) | Click "Features ↗" | `product_cta_click`| `product_slug: job-match` |
| **JOB MATCH (`114:809`)**| Google Play Badge (`140:2192`)| Click badge | `store_click` | `store_platform: google_play` |
| **JOB MATCH (`114:809`)**| App Store Badge (`140:2231`) | Click badge | `store_click` | `store_platform: app_store` |
| **HOME MATCH (Future)** | Master Template Components | Clicks on Hero CTA / Badges | Same as Master | `product_slug: home-match` |

---

## 6. GTM Configuration Specification

In Week 4, the GTM container will be configured with the following standard assets:

### 6.1 GTM Variables
1. **DataLayer Variables:**
   * `dlv - page_type` $\rightarrow$ `page.page_type`
   * `dlv - product_slug` $\rightarrow$ `page.product_slug`
   * `dlv - cta_name` $\rightarrow$ `cta_name`
   * `dlv - store_platform` $\rightarrow$ `store_platform`
   * `dlv - form_status` $\rightarrow$ `form_status`
2. **Consent State Variables:**
   * `Consent Mode Default` $\rightarrow$ Built-in Google Consent Mode v2 flags.

### 6.2 GTM Triggers
* `Custom Event - page_view` (Event equals `page_view`)
* `Custom Event - product_view` (Event equals `product_view`)
* `Custom Event - product_cta_click` (Event equals `product_cta_click`)
* `Custom Event - store_click` (Event equals `store_click`)
* `Custom Event - contact_click` (Event equals `contact_click`)
* `Custom Event - form_submit` (Event equals `form_submit`)

### 6.3 GTM Tags
* **Tag 1: Google Tag (GA4 Configuration Tag):**
  * ID: `G-XXXXXXXXXX`
  * Trigger: All Pages (Initialization)
  * Fields: `product_slug = {{dlv - product_slug}}`, `page_type = {{dlv - page_type}}`
* **Tag 2: GA4 Event — Product CTA Click:**
  * Event Name: `product_cta_click`
  * Parameters: `product_slug`, `cta_name`, `cta_location`, `button_text`
  * Trigger: `Custom Event - product_cta_click`
* **Tag 3: GA4 Event — Store Click (Conversion):**
  * Event Name: `store_click`
  * Parameters: `product_slug`, `store_platform`, `badge_location`
  * Trigger: `Custom Event - store_click`
* **Tag 4: GA4 Event — Form Submit (Conversion):**
  * Event Name: `form_submit`
  * Parameters: `product_slug`, `form_id`, `form_status`
  * Trigger: `Custom Event - form_submit`

---

## 7. Consent Mode v2 & Privacy Protocol

1. **Initialization Script:**
   Placed directly in `<head>` before the GTM container snippet:
   ```html
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('consent', 'default', {
       'ad_storage': 'denied',
       'analytics_storage': 'denied',
       'ad_user_data': 'denied',
       'ad_personalization': 'denied',
       'wait_for_update': 500
     });
   </script>
   ```
2. **Consent Banner Update:**
   When the user grants consent in the Cookie Banner:
   ```javascript
   gtag('consent', 'update', {
     'analytics_storage': 'granted',
     'ad_storage': 'granted'
   });
   ```

---

## 8. Quality Assurance & Verification Protocol (Weeks 4–6)

During the implementation phase in Weeks 4–6, the engineering and QA teams will validate tracking using:

1. **GTM Preview & Debug Mode:**
   * Verify that each interaction pushes the exact expected DataLayer payload.
   * Verify that GTM Triggers fire the corresponding GA4 Tags.
2. **GA4 DebugView:**
   * Check real-time event streaming in GA4 console.
   * Ensure custom parameters (`product_slug`, `store_platform`) appear as custom dimensions.
3. **Network Payload Inspector:**
   * Inspect outbound HTTP requests to `collect?v=2...`.
   * Confirm that no customer PII (email, phone, name) is attached to payloads.
4. **Consent Enforcement Check:**
   * Test with consent denied: Confirm GA4 cookies (`_ga`, `_gid`) are NOT stored.
   * Test with consent granted: Confirm normal analytics session cookies are created.
