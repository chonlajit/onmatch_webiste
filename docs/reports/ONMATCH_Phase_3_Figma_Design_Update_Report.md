# ONMATCH Phase 3 — Figma Design Update Report & Manual Editing Specification

**Document ID:** `ONMATCH-PH3-FIGMA-UPDATE-REP-001`  
**Version:** `1.4` *(Documentation & Evidence Verified per `ONMATCH-PH3-DOC-VERIFY-001`)*  
**Authorization References:**
- `ONMATCH-PH3-DG-001` (Design Gap Resolution & Approval)
- `ONMATCH-PH3-FIGMA-UPDATE-001` (Status: `APPROVED — DESIGN UPDATE ONLY`)
- `ONMATCH-PH3-DG-DECISION-001` (Status: `APPROVED — ALL 5 DESIGN DECISIONS CONFIRMED`)
- `ONMATCH-PH3-DOC-CLARIFICATION-002` (Status: `Documentation Update Only — v1.2`)
- `ONMATCH-PH3-FIGMA-DISCOVERY-REP-001` (`docs/reports/ONMATCH_Phase_3_Existing_Figma_Mobile_Audit.md`)
- `ONMATCH-PH3-FIGMA-EXEC-001` (Status: `EXECUTED — CONTROLLED FIGMA DESIGN EDITING COMPLETE`)
- `ONMATCH-PH3-DOC-VERIFY-001` (Status: `Documentation Verification & Correction Only — v1.4`)
- `ONMATCH-PH3-AUD-001` (`docs/reports/ONMATCH_Phase_3_Responsive_Audit_Report.md`)  
**Date:** 2026-11-28  
**Implementation Status:** **NOT AUTHORIZED — ZERO APPLICATION CODE MODIFIED**  
**Figma Execution Status:** **`PARTIAL COMPONENTIZATION / VISUAL CORRECTIONS EXECUTED — VERIFICATION FINDINGS DOCUMENTED IN §10 BEFORE FORMAL DESIGN REVIEW`**

## Revision History

| Version | Date | Reference | Summary of Changes |
|---|---|---|---|
| `1.0` | 2026-11-28 | `ONMATCH-PH3-FIGMA-UPDATE-001` | Initial Figma MCP capability audit, target page inventory, complete DG-01–DG-06 manual Figma editing specification, and 4 open design decisions. |
| `1.1` | 2026-11-28 | `ONMATCH-PH3-DG-DECISION-001` | Incorporated all 5 confirmed Final Design Decisions (`DD-01` – `DD-05`), replaced Unresolved Decisions with Design Decision Register (`0` unresolved items), amended `DG-02`, `DG-04`, `DG-05`, Viewport Classification, Breakpoint Matrix, and Manual Figma Editing Checklist. |
| `1.2` | 2026-11-28 | `ONMATCH-PH3-DOC-CLARIFICATION-002` | Clarified exact Legacy Frame IDs and added `BASELINE_MOCK` attribution to Corporate About statistics. |
| `1.3` | 2026-11-28 | `ONMATCH-PH3-FIGMA-EXEC-001` | Executed all controlled Figma Mobile corrections in place on authoritative file `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`), created `Onmatch concept and design - tablet` (`397:729`) with the 3 approved `1024px` Tablet artboards, captured Before/After visual verification screenshots, and documented exact modified/created node IDs and component reuse inventory. |
| `1.4` | 2026-11-28 | `ONMATCH-PH3-DOC-VERIFY-001` | Reconciled Footer node references, verified Mobile Navbar component identities and instances, and audited Before/After screenshot evidence accessibility and visual verification status. |

> [!NOTE]
> **Documentation Verification Update (v1.4 — `ONMATCH-PH3-DOC-VERIFY-001`):**  
> Read-only Figma metadata verification on **`Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`)** confirmed: (1) Footer component relationships (`ISSUE-01` reconciled — `396:1258` and `309:1083` instance `309:1067` from `309:1078`; `309:1593` instances `309:1577` from `309:1588`; `309:1551` inside `309:1562` is an unrelated historical `JOB MATCH` footer left untouched per `DD-04`), (2) Mobile Navbar component sets `site-header-mobile / corporate` and `site-header-mobile / product` do **not** exist as reusable `COMPONENT_SET` nodes (`ISSUE-02` marked **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** — headers and drawers exist as standalone `FRAME` nodes), and (3) all 30 referenced Before/After screenshots were visually verified in the local agent session cache (`VERIFIED`), but their relative `steps/...` paths are **`MISSING` inside the Git repository** (`ISSUE-03`). **Zero Figma edits and zero application source-code edits occurred during v1.4 verification.**

---

## 1. Figma MCP Capabilities Verification

Inspected all 10 tool schemas registered on the connected `figma` MCP server (`C:\Users\Admin\.gemini\antigravity\mcp\figma\*.json`) and verified MCP resources (`list_resources` → 0 resources):

| Tool Name | Capability Type | Can Create/Edit Figma Frames or Layers? |
|---|---|---|
| `get_metadata` | Read-Only (XML tree, IDs, coordinates, dimensions) | No |
| `get_design_context` | Read-Only (reference code, metadata, screenshot) | No |
| `get_screenshot` | Read-Only (PNG render of existing node) | No |
| `get_variable_defs` | Read-Only (Figma design variables) | No |
| `get_motion_context` | Read-Only (animation keyframe metadata) | No |
| `get_figjam` | Read-Only (FigJam node inspection) | No |
| `get_code_connect_map` | Read-Only (Code Connect links) | No |
| `get_code_connect_suggestions` | Read-Only (Code Connect AI suggestions) | No |
| `add_code_connect_map` | Metadata Link Only (maps node ID → code file) | **No** (does not edit canvas/layers) |
| `send_code_connect_mappings` | Metadata Link Only (bulk Code Connect mapping) | **No** (does not edit canvas/layers) |

**Result (v1.0–v1.2 Historical):** The legacy local `figma` Desktop MCP server was read-only.  
**Result (v1.3 Execution):** Upgraded to the official Figma Partner Plugin (`figma_figma` MCP server, authenticated via `whoami` as `CJ` with `Full` seat, session `9f763800-eb59-4b3b-a6f5-8a30080fb266`), enabling full Plugin API authoring (`use_figma`) and visual PNG verification (`get_screenshot`) directly on `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`).

---

## 2. Target Figma File & Page Inventory (Verified Read-Only — v1.4)

**Authoritative Figma File:** `Onmatch_web`  
**Authoritative Figma File Key:** **`iWHmlWyC4FryNrnEu1nsew`** *(reconciled in `ONMATCH-PH3-FIGMA-DISCOVERY-REP-001` from earlier copy `dBVFiOO3kJmL1dKiA2nrNl`)*

| Page / Canvas ID | Page Name | Verified State (Read-Only Metadata Audit — v1.4) | Role in Phase 3 Execution & Verification |
|---|---|---|---|
| `0:1` | `Onmatch concept and design - pc` | Complete Desktop `1440px` masters (`2:2`, `223:405`, `303:702`, `104:535`, `223:554`, `223:406`); no Mobile Navbar component sets | **Preserved untouched**; referenced for Desktop About infographic (`cd029c1b...`), Product Hero (`223:440`), and `overview-phone.png` (`bd5e391b...`) |
| `89:396` | `Onmatch concept and design - mobile` | **7 Mobile Top-Level `FRAME` Artboards (`390px`):** `104:367` (`landing-page-mobile`, `390×6624`), `309:751` (`contact-page-mobile`, `390×1601`), `313:2571` (`product-page-mobile`, `390×9721`), `329:551` (`landing-drawer-mobile`, `390×844`), **`396:1144`** (`landing-drawer-mobile / products-expanded`, `390×844`), `322:551` (`product-drawer-mobile`, `390×844`), **`396:1206`** (`product-drawer-mobile / switcher-expanded`, `390×844`). **Verified child relationships:** Closed headers (`166:93`, `309:762`, `313:2572`) and drawers are standalone `FRAME` nodes (`mainComponent: null`); Footers `309:1083` (`104:367`) & **`396:1258`** (`313:2571`) are `INSTANCE` of **`309:1067`** (`309:1078`); Footer `309:1593` (`309:751`) is `INSTANCE` of **`309:1577`** (`309:1588`) | **Corrected in place** (no duplicate Mobile pages created); visual layout compliant with `DD-01`–`DD-05`; Mobile Navbar componentization remains **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** (`ISSUE-02`) |
| `12:407` | `component` | Desktop symbols (`12:461`..`137:1783`, including Desktop `28:323` `appbar` `1440×116`) + `175:232` (`product mobile`, card set `175:272`). **Confirmed via read-only walk:** `site-header-mobile / corporate` and `site-header-mobile / product` `COMPONENT_SET`s do **NOT** exist here | Preserved unchanged; target canvas for future Mobile Navbar componentization if requested during Design Review (`ISSUE-02`) |
| `280:1644` | `Product card motion` | Desktop card drawer states (`280:855`) | Preserved unchanged |
| `309:750` | `Mobile motion components` | Updated `309:821`/`309:822` (`309:844` About Mobile, `390×1562`, Desktop Content Master + `BASELINE_MOCK`); **5 exact legacy JOB MATCH component sets prefixed `[LEGACY — DO NOT USE]`** (`309:1110`/`309:1093`, `309:1168`/`309:1131`, `309:1244`/`309:1209`, `309:1339`/`309:1283`, `309:1473`/`309:1399`); **3 distinct Footer Component Sets verified:** (1) **`309:1078`** (`Mobile section motion / footer`, variants `309:1067 State=Rest` & `309:1068 State=Hover` — **Shared ONMATCH Global Mobile Footer**, instanced by `309:1083` & `396:1258`), (2) **`309:1588`** (`Mobile contact motion / footer`, variants `309:1577 State=Rest` & `309:1578 State=Hover` — ONMATCH Contact Mobile Footer, instanced by `309:1593`), (3) **`309:1562`** (`Mobile product motion / footer`, variants **`309:1551 State=Rest`** & `309:1552 State=Hover` — **unrelated historical `JOB MATCH` product footer**, explicitly untouched per `DD-04`); no Mobile Navbar component sets | `DG-06`, `DD-04`, and `ISSUE-01` footer provenance verified read-only |
| `315:1570` | `Mobile product components` | Preserved compliant `350px` touch card drawers (`315:819`: `315:840`–`315:1285`); updated `315:1458` (`315:1399` Buyer `"สำหรับผู้ซื้อ"` + `315:1438` Seller `"สำหรับผู้ขาย"` with 5 CAR MATCH steps each + artwork placeholders); no Mobile Navbar component sets | Compliant touch drawers preserved; Role Selector fixed cleanly at component level |
| **`397:729`** *(NEW)* | **`Onmatch concept and design - tablet`** | **EXACTLY 3 Tablet `1024px` `FRAME` Artboards:** `397:730` (`landing-page-tablet-1024`, `1024×3492`), `397:854` (`product-page-tablet-1024`, `1024×4676`), `397:1020` (`contact-page-tablet-1024`, `1024×1147`). **Verified child types:** Tablet headers (`397:731`, `397:855`, `397:1021`) and Tablet 2×2 footers (`397:834`, `397:1000`, `397:1072`) are standalone `FRAME` nodes (`mainComponent: null`), NOT component instances | Created per `DG-05`, `DD-03`, and `DD-05` (zero `768px` Tablet artboards created); header/footer componentization not established (`ISSUE-02`) |

---

## 3. DG-01 Through DG-06 Completion Status (Updated — v1.4 Verified)

| Gap ID | Title | Visual Execution Status | Component Relationship Status (`ISSUE-02`) | Created / Modified Node IDs in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`) |
|---|---|---|---|---|
| **DG-01** | Mobile Product Navbar & Drawer + Product Switcher | **VISUALLY EXECUTED** | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** *(standalone `FRAME`s; no `site-header-mobile / product` `COMPONENT_SET`)* | Modified `FRAME`s: `313:2572` (`72px` header, Download CTA removed), `322:551` (`319:551`, `319:552`, `319:558` — Logo, Switcher Collapsed, `Product`/`Features`/`How it works`, `Download` CTA); Created `FRAME`: **`396:1206`** (`product-drawer-mobile / switcher-expanded`); Tablet `FRAME`: **`397:855`** |
| **DG-02** | Mobile Corporate Navbar & Slide-over Drawer (`DD-01` applied) | **VISUALLY EXECUTED** | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** *(standalone `FRAME`s; no `site-header-mobile / corporate` `COMPONENT_SET`)* | Modified `FRAME`s: `166:93` & `309:762` (`72px` closed headers, `Contact` CTA removed), `329:551` (`331:571`, `331:572`, `331:578` — Logo, `Home` removed, `About us`/`Products ▾`/`News`/`Contact us`, `Contact us .` CTA); Created `FRAME`: **`396:1144`** (`landing-drawer-mobile / products-expanded`); Tablet `FRAME`s: **`397:731`**, **`397:1021`** |
| **DG-03** | Corporate Mobile Page Reference (`104:367`, `309:751`) | **COMPLETED & VERIFIED** | **FOOTER INSTANCES VERIFIED (`ISSUE-01`)** (`309:1083` → `309:1067`; `309:1593` → `309:1577`); Headers standalone `FRAME`s (`ISSUE-02`) | Modified: `104:367` (`390×6624`, reflowed after `309:849` update, `x=0` aligned), `309:751` (`390×1601`, reflowed cleanly under `72px` header) |
| **DG-04** | Complete Mobile Product Page — 8 Sections (`DD-02`, `DD-04` applied) | **COMPLETED & VERIFIED** | **FOOTER INSTANCE VERIFIED (`ISSUE-01`)** (`396:1258` → `309:1067`); Touch cards (`315:1570`) & Role Selector (`315:1458`) verified; Header `313:2572` standalone `FRAME` (`ISSUE-02`) | Modified: `313:2571` (`390×9721`), `313:2586`/`313:2593` (Dark Hero aligned to `223:440`), `313:2618`/`313:2628`–`2632` (`1,000+ Downloads`, `4.4 ★ Rating`, `BASELINE_MOCK`), `313:2651` + `315:1458` (`315:1399` Buyer / `315:1438` Seller), `313:2655`/`313:2658` (`350×197` 16:9 placeholder), `313:2685`/`313:2686`/`313:2708` (`CAR MATCH` + App Store Coming Soon); Created: **`396:1250`** (`overview-phone-showcase`, `DD-02` centered `220×440` `≤260px`), **`396:1258`** (`INSTANCE` of `309:1067` from `309:1078`); Preserved: `313:2635`, `313:2641`, `313:2668` |
| **DG-05** | Tablet Responsive Frames & Breakpoint Spec (`DD-03`, `DD-05` applied) | **VISUALLY EXECUTED** | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** *(Tablet headers `397:731`/`397:855`/`397:1021` and 2×2 footers `397:834`/`397:1000`/`397:1072` are standalone `FRAME`s)* | Created Page **`397:729`** (`Onmatch concept and design - tablet`) with exactly 3 artboards: **`397:730`** (`landing-page-tablet-1024`), **`397:854`** (`product-page-tablet-1024`), **`397:1020`** (`contact-page-tablet-1024`) |
| **DG-06** | Update Corporate About Mobile (`309:821` / `309:822`) | **COMPLETED & VERIFIED** | **COMPONENT & INSTANCE VERIFIED** (`309:849` → `309:821` inside `309:844`) | Modified: `309:821` (`State=Rest`, `390×1562`), `309:822` (`State=Hover`, `390×1562`), `309:844` (`COMPONENT_SET`), `309:849` (`INSTANCE` in `104:367`) — Desktop Content Master + Infographic `cd029c1b...` + `BASELINE_MOCK` |

---

## 4. Finalized Figma Design Update Specification (All 8 Deliverables)

All specifications strictly follow approved ONMATCH Design Tokens (`src/styles/tokens.css` v1.1.0):
* **Brand Yellow:** `#ffca24` (`--color-brand-primary`)
* **Primary Charcoal Text / Dark Surface:** `#20201e` (`--color-charcoal-900`) — never `#000000`
* **Dark Card Surface:** `#30302c` (`--color-charcoal-700`) | **About Dark Panel:** `#242421`
* **Warm Surface / Card:** `#f6f5f0` (`--color-sand-100`) / `#fffcf2` (`--color-sand-50`)
* **Border Subtle:** `#deded6` (`--color-sand-300`)
* **Typography:** `Inter` (Latin/UI) + `Noto Sans Thai` (Thai)

---

### 4.1 Deliverable 1 — Corporate Mobile Navbar & Slide-over Drawer (`DG-02`, Amended per `DD-01`)

**Target Canvas:** `12:407` (`component`, new component set) + instanced on `89:396` (`Onmatch concept and design - mobile`) and `Onmatch concept and design - tablet` (`≤1024px`)  
**Baseline:** `ONMATCH_SYSTEM_ARCHITECTURE.md` §10 + Desktop `104:535` (`site-header`) + **`DD-01`**

#### Component Set: `site-header-mobile / corporate` *(Verification Status — `ISSUE-02`: **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`**)*
> [!WARNING]
> **Actual Figma Implementation State (Verified Read-Only in v1.4):** No `COMPONENT_SET` or `COMPONENT` named `site-header-mobile / corporate` currently exists in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`). The approved visuals were executed in place as standalone **`FRAME`** nodes (`mainComponent: null`): Mobile closed headers `166:93` (in `104:367`) and `309:762` (in `309:751`), Mobile open drawers `329:551` (collapsed) and `396:1144` (products expanded) on `89:396`, and Tablet closed headers `397:731` (in `397:730`) and `397:1021` (in `397:1020`) on `397:729`. Do not treat these `FRAME` nodes as Figma component instances.
* **Variant 1: `State=Closed`** (`390 × 72 px` mobile / fluid `100% × 72 px` up to `1024px`, Auto Layout Horizontal, `padding: 0 16px` mobile / `0 24px` tablet, `justify: space-between`, `align: center`, Fill `#ffffff`, Bottom border `1px solid #deded6`)
  * Left: `site-header__brand-link` — ONMATCH Logo mark (`36 × 24 px`) + `ONMATCH` (`Inter Bold 20px`, `#20201e`, gap `8px`). **Tapping logo navigates to Corporate Homepage (`/`).**
  * Right: `site-header__hamburger-btn` — `44 × 44 px` touch target (3 horizontal bars `22 × 2 px`, `#20201e`, `rx: 1px`, vertical gap `5px`)
* **Variant 2: `State=Open (Drawer)`** (`390 × 844 px` full viewport overlay frame)
  * **Backdrop Layer (`mobile-drawer__backdrop`):** Full viewport, Fill `rgba(32, 32, 30, 0.6)` + Background Blur `4px`
  * **Slide-over Panel (`mobile-drawer__panel`):** Width `320 px` (`min(85vw, 360px)`), Height `100%`, anchored right, Fill `#ffffff`, Shadow `-4px 0 24px rgba(0,0,0,0.25)`
  * **Transition Annotation:** Slide-in from right (`translateX(100%) → translateX(0)`), `250ms ease-out`
  * **Drawer Top Bar (`72 px`):** `padding: 0 20px`, Bottom border `1px solid #deded6`, Left: `ONMATCH` logo + brand (tappable link to `/`), Right: Close button `✕` (`44 × 44 px`, `#20201e`)
  * **Drawer Nav List (`padding: 24px 20px`, vertical gap `4px`) — Finalized per `DD-01`:**
    * **Strict Rule (`DD-01`):** **Do NOT display a separate `Home` navigation item** in the Corporate Mobile Drawer. Tapping the `ONMATCH` logo returns users to the Corporate Homepage (`/`).
    1. `About us` (`Inter Medium 20px`, `#20201e`, row height `48px`)
    2. `Products` (Expandable accordion row, `20px` + chevron `▾`, expands dynamic published products list e.g. `CAR MATCH` with `<ProductIcon />` indented `16px`)
    3. `News` (`20px`, `#20201e`, row height `48px`)
    4. `Contact us` (`20px`, `#20201e`, row height `48px`)
  * **Drawer Footer CTA (`padding: 20px`, pinned bottom / below divider):**
    * Primary Pill Button: `Contact us .` (`width: 100%`, `height: 44px`, `radius: 9999px`, Fill `#ffca24`, Text `Inter SemiBold 16px`, `#20201e`)

---

### 4.2 Deliverable 2 — Product Mobile Navbar & Drawer + Product Switcher (`DG-01`)

**Target Canvas:** `12:407` (`component`, **separate** component set from Corporate!) + instanced on `89:396` and `Onmatch concept and design - tablet` (`≤1024px`)  
**Baseline:** Desktop Product Navbar `223:554` (`site-header`) + Approved `DG-01`

#### Component Set: `site-header-mobile / product` *(Verification Status — `ISSUE-02`: **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`**)*
> [!WARNING]
> **Actual Figma Implementation State (Verified Read-Only in v1.4):** No `COMPONENT_SET` or `COMPONENT` named `site-header-mobile / product` currently exists in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`). The approved visuals were executed in place as standalone **`FRAME`** nodes (`mainComponent: null`): Mobile closed header `313:2572` (in `313:2571`), Mobile open drawers `322:551` (switcher collapsed) and `396:1206` (switcher expanded) on `89:396`, and Tablet closed header `397:855` (in `397:854`) on `397:729`. Do not treat these `FRAME` nodes as Figma component instances.
* **Variant 1: `State=Closed`** (`390 × 72 px` mobile / fluid `100% × 72 px` up to `1024px`, Fill `#ffffff`, Bottom border `1px solid #deded6`, `padding: 0 16px` mobile / `0 24px` tablet)
  * Left: `ONMATCH` logo mark + brand text (`20px Bold`, `#20201e`)
  * Right: Hamburger button (`44 × 44 px`, `#20201e`)
  * **Strict Rule (`DG-01`):** **NO `Download` CTA button on the 72px header bar** (`Download` CTA lives strictly inside the Drawer).
* **Variant 2: `State=Open / Switcher=Collapsed`** (`390 × 844 px` overlay)
  * Same Backdrop (`rgba(32,32,30,0.6)` + `blur(4px)`) & Right Slide-over Panel (`320px`, `250ms ease-out`, `#ffffff`)
  * **Drawer Top Bar (`72 px`):** `ONMATCH` logo + Close `✕` (`44 × 44 px`)
  * **Product Switcher Accordion Row (`mobile-drawer__product-switcher`):**
    * Label: Current active product (e.g., `Product · CAR MATCH`) with `<ProductIcon />` + chevron `▾` (`48px` row height, Fill `#f6f5f0`, `radius: 10px`, `padding: 0 16px`)
  * **Product Section Anchor Links (from `resolveProductSections()`, `padding-top: 16px`, vertical gap `4px`):**
    * `Product` (`#hero`) — active indicator: `#ffca24` left accent bar `3px` or `#ffca24` underline + Bold
    * `Features` (`#features`) — `Inter Medium 18px`, `#20201e`, row height `48px`
    * `How it works` (`#guide`) — `Inter Medium 18px`, `#20201e`, row height `48px`
  * **Drawer Primary CTA (pinned bottom, `padding: 20px`):**
    * `Download` (`width: 100%`, `height: 44px`, `radius: 9999px`, Fill `#ffca24`, Text `Inter SemiBold 16px`, `#20201e` — scrolls to `#download` and closes drawer)
* **Variant 3: `State=Open / Switcher=Expanded`** (`390 × 844 px` overlay)
  * Product Switcher Accordion expanded (`chevron ▴`), displaying published products dynamically (active product highlighted with Fill `#ffca24` / Bold `#20201e`; empty state annotation: `"ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่"`).

---

### 4.3 Deliverable 3 — Complete Corporate Mobile Page (`DG-03` + `DG-06`)

**Target Canvas:** `89:396` (`Onmatch concept and design - mobile`)  
**Primary Design Frame (`390px`):** `landing-page-mobile` (`width: 390 px`, Auto Layout Vertical, `clipContent: true`)

| Order | Section | Source Reference Frame | Mobile `390px` Layout Spec |
|---|---|---|---|
| 0 | **Corporate Mobile Header** | New `site-header-mobile / corporate` (`State=Closed`) | Sticky `390 × 72 px` (`#ffffff`) |
| 1 | **Hero + Yellow Strip** | `309:775` (`Mobile section motion / Hero`) | Remove blank top bar from `309:775` (replaced by Header); Stack eyebrow → H1 (`36–40px`, `32–36px` at `≤480px`) → subtitle → CTA `Explore Products` + `Learn more →` (`white-space: nowrap`) → hero photo (`100%` width) → fluid divider `100%` → product tags (`01 CAR MATCH`) → `YellowUtilityStrip` (`44px`, `#ffca24`) |
| 2 | **About ONMATCH** | Updated `309:821` (see Deliverable 6 / §4.6) | 1-column stack using **Desktop Content Master** (Header + Infographic + Narrative + `ONMATCH ECOSYSTEM` dark card + `Commitment` banner) |
| 3 | **Mission (4 Pillars)** | `309:871` (`Mobile section motion / Mission`) | Dark `#20201e`, 1-column vertical stack of 4 cards (`#30302c`, `padding: 24px`, `height: auto`, gap `16px`) |
| 4 | **Products** | `309:915` (`Mobile section motion / Products`) | Yellow top band (`#ffca24`) transitioning to `#ffffff`, stacked header, 1-column full-width product cards (`width: 100%`), bottom tagline centered |
| 5 | **News & Insights** | `309:983` (`Mobile section motion / news`) | 1-column featured card (`#f6f5f0`, `radius: 16px`, `padding: 20px`), top media (`100%` width, `16:10`) → meta → title → summary → `อ่านบทความฉบับเต็ม →` CTA → Prev/Next + counter (`01 / 03`) row cleanly below card |
| 6 | **Global Footer** | `309:1067` (`State=Rest` inside `309:1078` `Mobile section motion / footer`) → instanced as `309:1083` on `104:367` | Dark `#20201e`, 1-column stack (`padding: 48px 16px 32px`, gap `32px`): Brand → Navigation → Products (dynamic published list) → Contact → Bottom copyright stacked vertically |

*Companion Primary Frame (`390px` on `89:396`):* **`contact-page-mobile` (`309:751`)** — standalone `72px` header `FRAME` `309:762` → Contact Intro & Details (`309:1042`, `INSTANCE` of `309:1011`) → Single-column Contact Form Card (`#f6f5f0`, `padding: 24px 16px`, Name/Company/Email/Message stacked 1-col, full-width `#ffca24` submit button `height: 52px`, PDPA note) → Contact Mobile Footer (`309:1593`, verified `INSTANCE` of **`309:1577`** `State=Rest` inside separate component set **`309:1588`** `Mobile contact motion / footer` — identical ONMATCH copy to `309:1067`, distinct master component).

---

### 4.4 Deliverable 4 — Complete Mobile Product Page — All 8 Sections (`DG-04`, Amended per `DD-02` & `DD-04`)

**Target Canvas:** `89:396` (`Onmatch concept and design - mobile`)  
**Primary Design Frame (`390px`):** `product-page-mobile` (`width: 390 px`, Auto Layout Vertical, `clipContent: true`)  
**Master Alignment:** Shared Product Template (`223:405` CAR MATCH Master) + Reusable Touch Components (`315:1570`).

**Legacy Frame Handling (`DD-04`):**
* **Preserve** existing legacy JOB MATCH mobile frames on Canvas `309:750` for historical reference (do **NOT** delete or overwrite).
* Apply exact naming prefix **`[LEGACY — DO NOT USE]`** to all 5 frames:
  * `309:1093` → `[LEGACY — DO NOT USE] Mobile product motion / Hero banner`
  * `309:1131` → `[LEGACY — DO NOT USE] Mobile product motion / About product`
  * `309:1209` → `[LEGACY — DO NOT USE] Mobile product motion / key features`
  * `309:1283` → `[LEGACY — DO NOT USE] Mobile product motion / how to use`
  * `309:1399` → `[LEGACY — DO NOT USE] Mobile product motion / why us and download`

| # | Section (`id`) | Mobile `390px` Layout Specification | Figma Component / Token Ref |
|---|---|---|---|
| 0 | **Header** | `site-header-mobile / product` (`State=Closed`, `390 × 72 px`) | New component (§4.2) |
| 1 | **Hero (`#hero`)** | Dark gradient `#20201e` → charcoal; Padding `32px 16px 0`; Stack vertically: Tagline (`14px` `#ffca24`) → H1 (`36–40px Bold`, `32–36px` at `≤480px`, `#ffffff` + `#ffca24` accent, zero clipping) → Description (`15px`, `#deded6`) → `Features ↗` pill CTA (`height: 44px`, `#ffca24`) → Platform pills (`IPHONE`, `ANDROID`) → Hero phone visual (`assets.hero`, centered below text, `max-width: 320px`, `height: auto`, zero text overlap) → Yellow strip (`#ffca24`, stacked 2 lines on `390px`, `padding: 10px 16px`) | `280:372` tokens & copy |
| 2 | **About (`#about`)** | Dark rounded panel `#242421` (`border-bottom-radius: 32px`, `padding: 40px 16px`); Vertical stack (gap `24px`): Top row (App logo yellow box `88 × 88 px`, `radius: 20px` + Product Name & Eyebrow `ABOUT {NAME}`) → H2 (`24px Bold #ffffff`) → Description (`15px #deded6`) → Stats 2-column horizontal row (`1fr 1fr`, gap `12px`: Yellow `1,000+ Downloads` pill + Light `4.4 ★ Rating` pill, retaining `BASELINE_MOCK` attribution) | `280:421` dark theme |
| 2b | **`overview-phone.png` — Finalized Positioning (`DD-02`)** | **Mobile (`≤768px`, Finalized per `DD-02`):** Display `overview-phone.png` as an **inline centered visual** positioned **between `#about` and `#benefits`**, **`max-width: 260px`**, `height: auto` (preserve aspect ratio), **no absolute positioning**, zero overlap with text, cards, or adjacent sections.<br>**Tablet (`769–1024px`):** Dedicated non-overlapping showcase visual (e.g., centered inline `max-width: 340px` between `#about` and `#benefits`, zero collision).<br>**Compact Desktop (`1025–1280px`):** Right-aligned/scaled strictly clear of `#benefits` and `#features` cards (zero overlap).<br>**Desktop (`>1280px`):** Exact Figma `223:407` coordinates (`x=1064, y=313, w=814` inside `1440px` overview frame — zero overlap with Benefits/Features `0..1070px`). | `223:407` (Desktop) + `DD-02` (Mobile `≤768px`) |
| 3 | **Benefits (`#benefits`)** | White background `#ffffff`, `padding: 40px 16px`; Yellow Headline (`24px Bold #ffca24`) → **1-column vertical stack** (`gap: 16px`) of `350px` / `100%` touch drawer cards (`#30302c`, tap-to-toggle `Drawer=Closed` / `Drawer=Open`) | `315:840`, `315:872`, `315:905` (`315:1570`) |
| 4 | **Features (`#features`)** | Dark panel `#242421` (`radius: 24px`, `padding: 40px 16px`); Eyebrow `key features` (`#ffca24`) + H2 `ฟีเจอร์หลัก` (`28px #ffffff`) → **1-column vertical stack** (`gap: 12px`) of `350px` / `100%` touch drawer cards (`315:937`–`315:1094`, `Drawer=Closed` & `Drawer=Open` states) | `315:937`–`315:1094` (`315:1570`) |
| 5 | **How It Works (`#guide`)** | Yellow banner `#ffca24` (`padding: 32px 16px`): Stack Eyebrow + H2 + Role Selector Pill (`คุณเป็นใคร`, full-width pill toggle `ผู้ซื้อ | ผู้ขาย`, hidden if `roleTabs.length <= 1`) → Warm surface `#f6f5f0` (`padding: 36px 16px`): Role heading (`32px Bold #20201e`) → **1-column vertical step list** (`gap: 32px`) with step badge `01`–`05` + title + centered phone screenshot (`max-width: 100%`) | `315:1458` (`315:1399` / `315:1438`) |
| 6 | **Video (`#video`)** | Dark surface `#20201e` (`padding: 48px 16px`); Eyebrow `Video` (`#ffca24`) + H2 (`24px #ffffff`) → **Responsive 16:9 landscape player container** (`width: 100%`, `aspect-ratio: 16 / 9`, `radius: 16px`, `overflow: hidden`) → Centered pagination dots below (auto-hidden when empty per Phase 2 KI-02) | `280:666` Desktop 16:9 direction |
| 7 | **Advantages (`#advantages`)** | Yellow top block (`#ffca24`, `padding: 40px 16px`): Eyebrow `WHY {NAME}?` + H2 (`28px #20201e`) + Description + centered `advantagesPhone` showcase (`max-width: 280px`) → Stacked dark panels (`#20201e`, `radius: 24px`, `padding: 24px 16px`, gap `20px`) for each `audienceBenefits` group (Buyer panel above Seller panel), each containing **1-column vertical touch cards** (`350px` / `100%`, `Drawer=Closed` / `Drawer=Open`) | `315:1133`–`315:1285` (`315:1570`) |
| 8 | **Download (`#download`)** | White surface `#ffffff` (`padding: 48px 16px`); Vertical stack (gap `24px`): Headline (`24px Bold #20201e` + `#ffca24` product name) → Vertical full-width Store Badges (`width: 100%`, `max-width: 320px`, `height: 60px`), preserving active `Google Play` & disabled `App Store (เร็วๆ นี้ / Coming Soon)` states | `280:796` Desktop Master |
| 9 | **Footer** | Shared ONMATCH Global Mobile Footer (`1-column vertical stack`, verified instance **`396:1258`** on `313:2571`). *Reconciliation (`ISSUE-01`): `309:1551` (`309:1562`) is an unrelated historical `JOB MATCH` product footer component left untouched per `DD-04` and is **NOT** referenced here.* | **`309:1067`** (`State=Rest` inside `309:1078` `Mobile section motion / footer`) |

---

### 4.5 Deliverable 5 — Tablet Responsive Design Specification & Artboards (`DG-05`, Amended per `DD-03` & `DD-05`)

**Target Canvas (New Page):** `Onmatch concept and design - tablet`

**Artboard Naming Rule (`DD-05`):**
* The Tablet page MUST contain **ONLY the 3 actual Tablet Landscape Design Artboards at `1024px`**:
  1. `landing-page-tablet-1024` (`1024 px`)
  2. `product-page-tablet-1024` (`1024 px`)
  3. `contact-page-tablet-1024` (`1024 px`)
* **Do NOT label `768px` as a Tablet Design Artboard.** `768px` is strictly a **Mobile Boundary Test**.
* If `768px` verification frames are retained (recommended on Canvas `89:396` under a separate Verification section), name them explicitly as:
  * `[BOUNDARY TEST] landing-page-mobile-768`
  * `[BOUNDARY TEST] product-page-mobile-768`
  * `[BOUNDARY TEST] contact-page-mobile-768`

**Tablet Component Specifications (`769–1024px`, incorporating `DD-03`):**
* **Header / Navigation (`≤1024px`):** Switches to `72px` Mobile Header + Slide-over Drawer (`DG-01` for Product, `DG-02` for Corporate).
* **Landing About:** Fluid 2-col (`1fr 1fr`, `gap: 32px`) at `1024px` (eliminating fixed `580px`), stacking to 1-col at `≤768px`.
* **Landing Mission:** **2-column × 2-row grid** (`repeat(2, 1fr)`, `gap: 20px`, `height: auto`, `min-height: 280px`).
* **Landing Products:** Fluid grid (`repeat(auto-fit, minmax(300px, 1fr))`), zero hover overflow.
* **Landing News:** Fluid 2-col (`minmax(0, 1fr) minmax(0, 1.1fr)`, `gap: 32px`) at `1024px`; stacks vertically at `≤768px`; Prev/Next controls cleanly below card.
* **Contact Page (`DD-03`):**
  * At **`1024px`** (`901–1024px`): Approved fluid 2-column layout (`minmax(0, 1fr) minmax(0, 1.15fr)`, `gap: 32px`, zero horizontal overflow).
  * At **`≤900px`**: Switch to **single-column stacked layout** (Intro above Form Card, full-width inputs, zero overflow/clipping, `≥44px` touch targets).
* **Product Page (`769–1024px`):**
  * `#about`: Fluid `140px 1fr auto` at `1024px`; stacks cleanly at `≤768px`.
  * `overview-phone.png`: Dedicated non-overlapping showcase visual (centered inline `max-width: 340px` between `#about` and `#benefits`, zero card/text overlap).
  * `#benefits`: Fluid 3-col (`repeat(3, minmax(0, 1fr))`, `gap: 20px`) at `1024px`; 1-col stack at `≤768px`.
  * `#features`: Fluid 2-col (`repeat(2, minmax(0, 1fr))`, `gap: 16px`) at `1024px`; 1-col touch drawers at `≤768px`.
  * `#guide`: 2-col (`gap: 32px`) at `1024px`; 1-col at `≤768px`.
  * `#video`: Fluid `16:9` landscape (`width: 100%`).
  * `#advantages` (**`DD-03`**):
    * At **`1024px`** (`901–1024px`): Approved **2-column panels** with fluid step cards (`minmax(0, 1fr)`, zero overflow).
    * At **`≤900px`**: Switch to **single-column stacked panels** (Buyer panel above Seller panel, zero overflow/clipping, uncompressed touch targets).
  * `#download`: Horizontal flex (`gap: 24px`) at `1024px`; vertical stack at `≤768px`.
* **Global Footer (`769–1024px`):** **2×2 grid** (`repeat(2, 1fr)`, `gap: 32px`).

---

### 4.6 Deliverable 6 — Updated Corporate About Mobile Design (`DG-06`)

**Target Existing Nodes on Canvas `309:750`:**
* `309:821` (`Mobile section motion / About ONMATCH` → `State=Rest`)
* `309:822` (`Mobile section motion / About ONMATCH` → `State=Hover`)

**Verified Defects in Current `309:821` (from `get_metadata`):**
1. Broken coordinates: `104:393` sits at `y=-24` (outside frame), `104:394` jumps to `y=519`, and `104:411` ends at `y=1713` exceeding frame height `1331px`.
2. Wrong content/assets: Uses legacy collage (`104:397`–`104:402`, hardcoded `"3 ผลิตภัณฑ์ · ทุกโอกาส"`) instead of the approved Desktop Content Master (`CorporateLandingPage.tsx` L288–383).

**Required Manual Figma Updates to `309:821` & `309:822` (`width: 390px`, Auto Layout Vertical, `padding: 48px 16px`, `gap: 24px`, `height: Hug Contents`):**
1. **Header Block:** Eyebrow `ABOUT ONMATCH` + H2 `ขับเคลื่อนนวัตกรรมเพื่อการเชื่อมต่อที่ไร้รอยต่อ` + Subtitle paragraph (1-col stack, horizontal yellow accent rule `48 × 3px`).
2. **Infographic Image (`about__image.png`):** Full-width (`358px`), `height: auto`, `radius: 16px`, subtle shadow — **exact same asset as Desktop**.
3. **Narrative Block 1:** `ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ` + `ONMATCH CORPORATION` + approved Thai paragraph.
4. **Horizontal Divider:** `1px solid #deded6`.
5. **Narrative Block 2:** `วิสัยทัศน์สู่อนาคต` + `VISION & COMMITMENT` + `Connecting People, Opportunities, and Tomorrow` + approved Thai paragraph.
6. **`ONMATCH ECOSYSTEM` Dark Card (`#20201e`, `radius: 16px`, `padding: 24px 20px`):** Yellow badge `ONMATCH ECOSYSTEM` + Title (`เชื่อมต่อทุกโอกาส ผ่าน {N} บริการหลัก`) + Description + 3-column compact stats row (`{N} Digital Product` / `10K+ Active Users` / `98% Satisfaction`, numbers in `#ffca24`).
   * **Data Attribution Rule (`BASELINE_MOCK`):** The three Corporate About statistics (`{N} Digital Product`, `10K+ Active Users`, `98% Satisfaction`) MUST be explicitly attributed as **`BASELINE_MOCK`** (mock placeholder data — consistent with Product About `BASELINE_MOCK` attribution in Section 4.4). Do **not** present these values as verified live statistics, preserve the existing numbers and copy without inventing or altering values, and replace `BASELINE_MOCK` only once verified live data is officially provided.
7. **`Commitment` Banner Card (`#fffcf2` / `#f6f5f0`, left accent `#ffca24`, `radius: 12px`, `padding: 20px`):** `ความมุ่งมั่นของเราต่อผู้ใช้งาน` + approved Thai commitment text.
8. **Remove** legacy layers `104:397`–`104:402` (square phone collage & hardcoded `"3"` badge).

---

## 5. Responsive Breakpoint & Viewport Classification Specification (Deliverable 7, Amended per `DD-03` & `DD-05`)

### 5.1 Official Viewport Classification (`DD-05`)

| Viewport Width | Classification | Purpose / Figma Artboard Rule |
|---:|---|---|
| **1440px** | Desktop Master Design | Existing approved Desktop Masters on Canvas `0:1` (`2:2`, `223:405`, `303:702`) |
| **1024px** | **Tablet Landscape Design** | Official Tablet Design Artboards (`landing-page-tablet-1024`, `product-page-tablet-1024`, `contact-page-tablet-1024`) |
| **900px** | **Tablet-to-Mobile Layout Transition Test** | Boundary where **Contact** and **Product `#advantages`** switch from 2-column to 1-column stack (`DD-03`) |
| **769px** | **Tablet Boundary Test** | Narrowest Tablet width (verifies Tablet grids & Drawer before `768px` mobile stack) |
| **768px** | **Mobile Boundary Test** | Widest Mobile width — **NOT a Tablet Design Artboard**; optional reference frames named `[BOUNDARY TEST] *-mobile-768` |
| **390px** | **Mobile Primary Design** | Primary Mobile Design Artboards on Canvas `89:396` (`landing-page-mobile`, `product-page-mobile`, `contact-page-mobile`) |
| **375px** | **Small Mobile Verification** | Small Mobile QA verification (`≤480px` refinements) |

### 5.2 Breakpoint Behavior Matrix (With `DD-01` – `DD-05` Applied)

| Tier | Viewport Range | Exact Boundary | Container Padding | Navbar | Landing Grids (About / Mission / Products / News) | Product Grids (Overview Phone / Benefits / Features / Guide / Video / Advantages / Download) | Contact & Footer |
|---|---|---|---|---|---|---|---|
| **Desktop Large** | `> 1280px` | `≥ 1281px` | `24px` (`max-w: 1312px`) | Desktop `94px` horizontal | 2-col / 4-col / Flex Row / 2-col | Phone at `x=1064` (`223:407`, zero overlap) / 3-col / 2-col (`400px`) / 2-col / 16:9 / 2 panels×3 / Row | 2-col / 4-col |
| **Compact Desktop / Fluid** | `1025px – 1280px` | `1280px` | `24px` | Desktop `94px` horizontal | Fluid 2-col (`1fr 1fr`) / 4-col / Wrap / Fluid 2-col | Phone right-cleared (zero overlap) / Fluid 3-col / Fluid 2-col / 2-col / 16:9 / Fluid 2 panels (`minmax(0,1fr)` cards) / Row | Fluid 2-col / 4-col |
| **Tablet (Upper)** | `901px – 1024px` | **`1024px` Drawer trigger** | `24px` | **Mobile Drawer `72px`** (`DD-01`: no `Home` in Corp Drawer; `DG-01`: `Download` in Prod Drawer) | Fluid 2-col (About/News) / **2-col Mission** / Fluid Grid Products | Non-overlapping inline showcase (`max-w: 340px`) / Fluid 3-col / Fluid 2-col / 2-col / 16:9 / **2-col Fluid Panels (`DD-03`)** / Row | **2-col Fluid Contact (`DD-03`)** / **2×2 Footer** |
| **Tablet (Lower Transition)** | `769px – 900px` | **`900px` transition (`DD-03`)** | `24px` | **Mobile Drawer `72px`** | Fluid 2-col (About/News) / **2-col Mission** / Fluid Grid Products | Non-overlapping inline showcase / Fluid 3-col or wrap / Fluid 2-col / 2-col / 16:9 / **1-col Stacked Panels (`DD-03`)** / Row | **1-col Stacked Contact (`DD-03`)** / **2×2 Footer** |
| **Mobile** | `481px – 768px` | **`768px` Mobile boundary (`DD-05`)** | `16px` | **Mobile Drawer `72px`** | **1-col** About (`DG-06`), Mission, Products, News | **Inline centered `overview-phone.png` (`max-w: 260px`, between `#about` & `#benefits`, `DD-02`)** / **1-col** Benefits (`315:1570`), Features (`315:1570`), Guide (`315:1458`), **16:9 Video**, Advantages (`315:1570`), Download | **1-col Contact** / **1-col Footer** |
| **Small Mobile** | `≤ 480px` | `480px` | `16px` (`12px` card pad) | **Mobile Drawer `72px`** (`88vw` panel) | 1-col; H1 `32–36px`, refined card padding | Same as Mobile (`overview-phone` `max-w: 260px` inline centered, `DD-02`), H1 `32–36px`, `≥44px` touch targets | 1-col; full-width inputs & `48–52px` submit / 1-col Footer |

---

## 6. Before / After Evidence & Reference Index (Audited — v1.4 `ISSUE-03`)

> [!IMPORTANT]
> **Screenshot Storage & Accessibility Audit (`ISSUE-03`):**  
> All **30** referenced PNG files (12 Before + 18 After) were verified to exist and were **visually inspected pixel-by-pixel** during this local Antigravity agent session at `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\.system_generated\steps\<step>\media_0.png` (**0 mismatches**).  
> **HOWEVER**, `d:\onmatchweb\steps` does **NOT** exist (`Test-Path` = `False`). Because these PNG files reside **outside the Git repository** in an ephemeral local session cache, relative `steps/<id>/media_0.png` paths are **`MISSING` inside the repository** and are **inaccessible to external reviewers** who only inspect the Git repo. Prior to Formal Design Review, either archive the required PNGs into an authorized repository review directory or review live nodes directly in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`).

| Target / Artboard | Node ID | Before Evidence & Status | After Evidence & Status | Repo Accessibility (`d:\onmatchweb`) | Visual QA Summary |
|---|---|---|---|---|---|
| Corporate Mobile Closed Header (`landing-page-mobile`) | `166:93` (`FRAME`) | `steps/2775/media_0.png` — **`VERIFIED`** (local) | `steps/2898/media_0.png` (`390×72`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Clean `72px` bar: ONMATCH logo + `44×44` Hamburger only (`DD-01`/`DG-02`) |
| Corporate Mobile Drawer (Collapsed) | `329:551` (`FRAME`) | `steps/2772/media_0.png` — **`VERIFIED`** (local) | `steps/2883/media_0.png` (`390×844`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | ONMATCH logo header, NO `Home` item (`DD-01`), `About us`, `Products ▾`, `News`, `Contact us`, `Contact us .` CTA |
| Corporate Mobile Drawer (Products Expanded) | **`396:1144`** (`FRAME`) | *(N/A — created in v1.3)* | `steps/2884/media_0.png` (`390×844`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `Products ▴` expanded revealing `CAR MATCH · Your Digital Showroom →` |
| Contact Mobile Page (`contact-page-mobile`) | `309:751` (hdr `309:762`, ftr `309:1593`) | `steps/2774/media_0.png` — **`VERIFIED`** (local) | `steps/2900/media_0.png` (`390×1601`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Clean `72px` header without redundant `Contact` pill; Contact form & ONMATCH footer (`309:1593` → `309:1577`) intact |
| Corporate About Mobile (`landing-page-mobile` → `about`) | `309:849` (`INSTANCE` → `309:821`) | `steps/2796/media_0.png` — **`VERIFIED`** (local) | `steps/2888/media_0.png` (`390×1562`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Desktop Content Master, ONMATCH Infographic, `ONMATCH ECOSYSTEM` (`1 / 10K+ / 98%` + `BASELINE_MOCK`), Commitment banner |
| Product Mobile Closed Header (`product-page-mobile`) | `313:2572` (`FRAME`) | `steps/2776/media_0.png` — **`VERIFIED`** (local) | `steps/2899/media_0.png` (`390×72`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Clean `72px` bar: ONMATCH logo + `44×44` Hamburger only (`DG-01`) |
| Product Mobile Drawer (Switcher Collapsed) | `322:551` (`FRAME`) | `steps/2773/media_0.png` — **`VERIFIED`** (local) | `steps/2885/media_0.png` (`390×844`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | ONMATCH logo, `SWITCH PRODUCT · CAR MATCH ▾`, `Product`/`Features`/`How it works`, `Download` CTA (`DG-01`) |
| Product Mobile Drawer (Switcher Expanded) | **`396:1206`** (`FRAME`) | *(N/A — created in v1.3)* | `steps/2886/media_0.png` (`390×844`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Switcher expanded with `CAR MATCH · Active` card + `← Back to ONMATCH Corporate` |
| Product Mobile Hero | `313:2586` (`FRAME`) | `steps/2782/media_0.png` — **`VERIFIED`** (local) | `steps/2928/media_0.png` (`390×716`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Dark charcoal `#20201E` aligned to Desktop Master `223:440`, yellow accent, centered unclipped dual phones |
| Product Mobile About | `313:2618` (`FRAME`) | `steps/2777/media_0.png` — **`VERIFIED`** (local) | `steps/2902/media_0.png` (`390×680`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `1,000+ Downloads`, `4.4 ★ Rating`, visible `BASELINE_MOCK` note; phone moved out per `DD-02` |
| Product Mobile `overview-phone.png` Showcase (`DD-02`) | **`396:1250`** (`FRAME`) | *(Previously cropped inside `313:2618`, see `steps/2777`)* | `steps/2927/media_0.png` (`390×488`, phone `220×440`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Inline centered between `#about` and `#benefits`, `≤260px` max-width, complete uncropped phone, zero overlap |
| Product Mobile How It Works | `313:2651` (`315:1458`) | `steps/2795/media_0.png` — **`VERIFIED`** (local) | `steps/2903/media_0.png` (`390×2057`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Active `ผู้ซื้อ` tab → `"สำหรับผู้ซื้อ"` + 5 CAR MATCH Buyer steps (and Seller variant `"สำหรับผู้ขาย"` + 5 Seller steps) |
| Product Mobile Video | `313:2655` (`313:2658`) | `steps/2785/media_0.png` — **`VERIFIED`** (local) | `steps/2904/media_0.png` (`390×374`, box `350×197`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Exact 16:9 (`350×197`) dark CAR MATCH placeholder; arrows/dots/JOB MATCH image removed; notes Gate C KI-02 auto-hide |
| Product Mobile App Download | `313:2685` (`FRAME`) | `steps/2787/media_0.png` — **`VERIFIED`** (local) | `steps/2905/media_0.png` (`390×483`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `"CAR MATCH"` spacing fixed; Google Play active; App Store disabled (`opacity 0.55`) + `"App Store · เร็วๆ นี้ (Coming Soon)"` |
| Product Mobile Global Footer | **`396:1258`** (`INSTANCE` → `309:1067`) | `steps/2800/media_0.png` (`313:2716` `JOB MATCH`) — **`VERIFIED`** (local) | `steps/2906/media_0.png` (`390×429`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | Shared ONMATCH Global Mobile Footer (`INSTANCE` of `309:1067` from `309:1078`) |
| **Tablet `1024px` — Corporate Landing** | **`397:730`** (`FRAME`) | *(N/A — new Page `397:729`)* | `steps/2929/media_0.png` (`1024×3492`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `72px` Drawer header (`397:731` `FRAME`), dark scrim Hero, 2-col About (`BASELINE_MOCK`), 2-col Mission, CAR MATCH Product card, 2-col News, 2×2 Footer (`397:834` `FRAME`) |
| **Tablet `1024px` — CAR MATCH Product** | **`397:854`** (`FRAME`) | *(N/A — new Page `397:729`)* | `steps/2930/media_0.png` (`1024×4676`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `72px` Drawer header (`397:855` `FRAME`), Dark Hero, 2-col About + non-overlapping `overview-phone.png`, 3-col Benefits, 2-col Features, 2-col 5 Buyer Steps, 16:9 Video, 2-col `DD-03` Advantages (`≤900px` annotation), Horizontal Store CTA, 2×2 Footer (`397:1000` `FRAME`) |
| **Tablet `1024px` — Contact** | **`397:1020`** (`FRAME`) | *(N/A — new Page `397:729`)* | `steps/2909/media_0.png` (`1024×1147`) — **`VERIFIED`** (local) | **`MISSING`** (outside repo) | `72px` Drawer header (`397:1021` `FRAME`), `DD-03` annotation, fluid 2-col Contact Info + Form, 2×2 Footer (`397:1072` `FRAME`) |
| Full-Page Mobile Landing (`104:367`) & Product (`313:2571`) Composites | `104:367`, `313:2571` | *(Captured per-section)* | **`MISSING`** *(only per-section After PNGs captured)* | **`MISSING`** | Per-section After PNGs verified above; full-frame composite captures not separately archived |

---

## 7. Design Decision Register & Execution Compliance Matrix (`DD-01` – `DD-05`)

**Unresolved Design Decisions Remaining:** **`0`**  
**Execution Compliance:** **`5 / 5 PASSED`**

| Decision ID | Scope | Status | Execution Verification in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`) |
|---|---|---|---|
| **DD-01** | Corporate Mobile Drawer: Home Navigation | **COMPLIANT (VERIFIED)** | `Home` removed from `329:551` & `396:1144`; `ONMATCH` logo placed in drawer header; nav items = `About us`, `Products` (collapsed/expanded), `News`, `Contact us` + `Contact us .` CTA; closed headers `166:93` & `309:762` set to `72px` (Logo + Hamburger only). |
| **DD-02** | `overview-phone.png` on Mobile (`≤768px`) | **COMPLIANT (VERIFIED)** | Removed from `313:2618` (`product-about`); placed inline centered inside dedicated frame **`396:1250`** between `product-about` and `benefits`, phone width `220px` (`≤260px`), complete uncropped mockup, zero absolute positioning/overlap. |
| **DD-03** | Tablet Contact & Product Advantages Breakpoint | **COMPLIANT (VERIFIED)** | `397:854` (`product-page-tablet-1024` Advantages) and `397:1020` (`contact-page-tablet-1024`) both implement 2-column layouts at `1024px` with explicit on-canvas `DD-03` breakpoint annotations (`2-Column at 1024px → 1-Column Stack at ≤900px`). |
| **DD-04** | Legacy JOB MATCH Mobile Frames (`309:750`) | **COMPLIANT (VERIFIED)** | Exact 5 legacy JOB MATCH component sets (`309:1110`/`309:1093`, `309:1168`/`309:1131`, `309:1244`/`309:1209`, `309:1339`/`309:1283`, `309:1473`/`309:1399`) preserved without deleting/overwriting content and prefixed `[LEGACY — DO NOT USE]`. **`309:1551` (`309:1562`) confirmed untouched.** |
| **DD-05** | `768px` Viewport Boundary Clarification | **COMPLIANT (VERIFIED)** | New page **`397:729`** (`Onmatch concept and design - tablet`) contains **EXACTLY 3** `1024px` artboards (`397:730`, `397:854`, `397:1020`) — zero `768px` Tablet artboards created. |

---

## 8. Execution Checklist (Completed under `ONMATCH-PH3-FIGMA-EXEC-001`)

- [x] **Task 1 (`DG-02` + `DD-01`):** Corrected Corporate closed mobile headers (`166:93`, `309:762` → `72px`) and Corporate Mobile Drawer (`329:551`) + created Products-expanded state (**`396:1144`**) with ONMATCH logo, no `Home` item, `About us`, `Products`, `News`, `Contact us`, and `Contact us .` CTA.
- [x] **Task 2 (`DG-01`):** Corrected Product closed mobile header (`313:2572` → `72px`, `Download` pill removed) and Product Mobile Drawer (`322:551`) + created Switcher-expanded state (**`396:1206`**) with `Product`, `Features`, `How it works`, and `Download` CTA inside drawer.
- [x] **Task 3 (`DG-06`):** Rebuilt Corporate About Mobile (`309:821` `State=Rest` & `309:822` `State=Hover`, `390×1562`) on Page `309:750` using Desktop Content Master, ONMATCH Infographic (`cd029c1b...`), `ONMATCH ECOSYSTEM` (`1 / 10K+ / 98%` + `BASELINE_MOCK`), and Commitment banner; reflowed `104:367` cleanly.
- [x] **Task 4 (`DD-04`):** Preserved & prefixed ONLY the 5 legacy JOB MATCH mobile product component sets/frames (`309:1093`, `309:1131`, `309:1209`, `309:1283`, `309:1399`) with `[LEGACY — DO NOT USE]` without touching `309:1551`.
- [x] **Task 5 (`DG-03`):** Verified and reflowed `104:367` (`landing-page-mobile`) and `309:751` (`contact-page-mobile`) on Page `89:396` with zero duplicate Mobile pages.
- [x] **Task 6 (`DG-04` + `DD-02`):** Corrected `313:2571` (`product-page-mobile`): aligned Hero (`313:2586`) to Desktop dark theme, fixed Product About typos & added `BASELINE_MOCK`, moved `overview-phone.png` into dedicated inline centered frame **`396:1250`** (`220×440`, `≤260px`), fixed `315:1458` Buyer/Seller Role Selector, updated Video (`313:2658`) to 16:9 (`350×197`) placeholder, fixed App Download (`CAR MATCH` + App Store Coming Soon), replaced legacy JOB MATCH footer with shared ONMATCH footer instance (**`396:1258`**), and preserved all 3 compliant `315:1570` touch-card sections (`313:2635`, `313:2641`, `313:2668`).
- [x] **Task 7 (`DG-05` + `DD-03` + `DD-05`):** Created Page **`397:729`** (`Onmatch concept and design - tablet`) containing **EXACTLY 3** `1024px` artboards (`397:730`, `397:854`, `397:1020`) with `DD-03` breakpoint annotations and `≤1024px` Drawer headers.
- [x] **Task 8 (Visual Verification):** Captured and visually inspected After screenshots for every modified Mobile section and all 3 new Tablet artboards; polished image framing and hero gradient scrim to 0 defects.
- [ ] **Task 9 (STOP GATE — Pending User Design Review):** Awaiting formal Design Review & explicit authorization before starting Phase 3 Responsive Implementation in application code.

---

## 9. Component Reuse vs Newly Created Inventory & Missing Content/Assets

### 9.1 Reused vs Newly Created Inventory (Reconciled — v1.4)

| Category | Verified Node IDs & Types | Verification Notes |
|---|---|---|
| **Preserved Existing Mobile Frames (Edited In Place — `FRAME`)** | `104:367`, `309:751`, `313:2571`, `329:551`, `322:551` (Page `89:396`); headers `166:93`, `309:762`, `313:2572` (all standalone `FRAME`s, `mainComponent: null`) | Zero duplicate Mobile pages created; headers/drawers are standalone `FRAME`s, **not** reusable navbar component instances (`ISSUE-02`) |
| **Updated Existing Reusable Components (`COMPONENT_SET` / `COMPONENT`)** | `309:844` (`309:821 State=Rest`, `309:822 State=Hover`, Page `309:750`, instanced by `309:849` in `104:367`); `315:1458` (`315:1399`, `315:1438`, Page `315:1570`, instanced by `313:2654` in `313:2651`) | Verified `INSTANCE → mainComponent` links |
| **Preserved Compliant Touch-Card Sections (Untouched)** | `313:2635` (Benefits — 3× `315:1570`), `313:2641` (Features — 6× `315:1570`), `313:2668` (Advantages — 6× `315:1570`) | Kept 100% intact per `ONMATCH-PH3-FIGMA-EXEC-001` |
| **Verified Footer Component Sets & Instances (`ISSUE-01`)** | **Shared ONMATCH Mobile Footer:** `309:1067` (`State=Rest` inside `309:1078` `Mobile section motion / footer`) → instanced by `309:1083` (`104:367`) & **`396:1258`** (`313:2571`). **Contact Mobile Footer:** `309:1577` (`State=Rest` inside `309:1588` `Mobile contact motion / footer`) → instanced by `309:1593` (`309:751`). **Unrelated Historical Node:** `309:1551` (`State=Rest` inside `309:1562` `Mobile product motion / footer`, legacy `"JOB MATCH"` copy) — explicitly untouched per `DD-04` and **not** referenced by `396:1258`. **Tablet Footers:** `397:834`, `397:1000`, `397:1072` (standalone `FRAME`s on `397:729`) | Full `mainComponent` provenance verified read-only |
| **Proposed Mobile Navbar Component Sets (`ISSUE-02`)** | `site-header-mobile / corporate` & `site-header-mobile / product` | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** (do not exist as `COMPONENT_SET`s anywhere in `iWHmlWyC4FryNrnEu1nsew`) |
| **Reused Verified Image Assets** | Desktop imageHashes reused (`about__image` `cd029c1b...`, `ONMATCH logo` `1ae56c93...`, `CAR MATCH hero` `2c006478...`, `CAR MATCH logo` `87148116...`, `overview-phone` `bd5e391b...`, `CAR MATCH card` `64858dfd...`, `News image` `cde010bd...`) | Zero fabricated visuals or external unverified assets |
| **Newly Created Frames / Artboards (`FRAME`)** | Page `397:729` (`Onmatch concept and design - tablet`) with 3 artboards (`397:730`, `397:854`, `397:1020`, containing standalone header `FRAME`s `397:731`, `397:855`, `397:1021` & footer `FRAME`s `397:834`, `397:1000`, `397:1072`); Mobile expanded drawer `FRAME`s `396:1144` & `396:1206`; Mobile `overview-phone-showcase` `FRAME` `396:1250` | Only authorized missing states & approved Tablet artboards created |

### 9.2 Missing Content / Assets (Flagged — Not Fabricated)

1. **CAR MATCH Step-by-Step Guide Artwork (Buyer Steps 01–05 & Seller Steps 01–05):** Replaced unrelated JOB MATCH screenshots in `315:1458` and Tablet `397:854` with clearly labeled `CAR MATCH Artwork Placeholder` frames until real approved CAR MATCH app screenshots are provided.
2. **CAR MATCH Overview Video & Video Poster Thumbnail:** Replaced unrelated JOB MATCH video poster in `313:2658` and Tablet `397:854` with a clean `16:9` dark CAR MATCH placeholder noting Phase 2 Gate C `KI-02` auto-hide behavior when no verified media is present.
3. **App Store Live URL:** App Store badge remains visually styled as disabled **`Coming Soon`** (`opacity 0.55`) until a live non-placeholder App Store URL replaces `id000000000`.
4. **Baseline Mock Metrics (`BASELINE_MOCK`):** Corporate About (`1 Digital Product`, `10K+ Active Users`, `98% Satisfaction`) and Product About (`1,000+ Downloads`, `4.4 ★ Rating`) carry explicit visible `* ข้อมูลอ้างอิงเบื้องต้น (BASELINE_MOCK)` attribution until replaced with verified production metrics.

---

## 10. Documentation Verification Results — ONMATCH-PH3-DOC-VERIFY-001

Read-only verification performed on **`Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`)** and workspace `d:\onmatchweb` with zero Figma modifications and zero application code modifications.

### 10.1 ISSUE-01 — Footer Reference Reconciliation: **`RESOLVED & VERIFIED`**
* **Verified Shared Mobile Footer Component:** `309:1067` (`State=Rest`, `COMPONENT`) inside `309:1078` (`Mobile section motion / footer`, `COMPONENT_SET`, Page `309:750`, variants `309:1067 State=Rest`, `309:1068 State=Hover`; ONMATCH copy).
* **Verified Instances of `309:1067`:**
  * `309:1083` (`site-footer`, `INSTANCE`, parent `104:367` `landing-page-mobile`) → `mainComponent: 309:1067`.
  * **`396:1258`** (`site-footer`, `INSTANCE`, parent `313:2571` `product-page-mobile`) → `mainComponent: 309:1067`.
* **Verified Separate Contact Mobile Footer Component & Instance:** `309:1593` (`site-footer`, `INSTANCE`, parent `309:751` `contact-page-mobile`) → `mainComponent: 309:1577` (`State=Rest`, `COMPONENT`) inside `309:1588` (`Mobile contact motion / footer`, `COMPONENT_SET`, Page `309:750`; identical ONMATCH copy, separate master). Reconciled §4.3.
* **Verified Historical / Unrelated Node `309:1551`:** `309:1551` (`State=Rest`, `COMPONENT`) inside `309:1562` (`Mobile product motion / footer`, `COMPONENT_SET`, Page `309:750`) contains legacy **`"JOB MATCH"`** text (`"Home / Features / How to use"`), is **unrelated** to `309:1067`/`396:1258`, and remains **untouched** per `DD-04`. Removed conflicting `309:1067 / 309:1551` reference from §4.4 Row 9.
* **Verified Tablet Footers (`397:729`):** `397:834` (in `397:730`), `397:1000` (in `397:854`), and `397:1072` (in `397:1020`) are standalone `FRAME` nodes (`mainComponent: null`).

### 10.2 ISSUE-02 — Mobile Navbar Component Inventory: **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`**
Read-only walks across Pages `12:407`, `309:750`, `89:396`, `397:729`, `315:1570`, and `0:1` confirmed that **neither** proposed reusable Mobile Navbar `COMPONENT_SET` exists in `Onmatch_web`:

| Proposed Component Set | Actual Status | Verified Existing Visual Nodes (All Standalone `FRAME`, `mainComponent: null`) |
|---|---|---|
| `site-header-mobile / corporate` | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** | Mobile Closed Headers: `166:93` (parent `104:367`), `309:762` (parent `309:751`); Mobile Open Drawers: `329:551` & `396:1144` (parent `89:396`); Tablet Closed Headers: `397:731` (parent `397:730`), `397:1021` (parent `397:1020`) |
| `site-header-mobile / product` | **`NOT VERIFIED — COMPONENT RELATIONSHIP NOT ESTABLISHED`** | Mobile Closed Header: `313:2572` (parent `313:2571`); Mobile Open Drawers: `322:551` & `396:1206` (parent `89:396`); Tablet Closed Header: `397:855` (parent `397:854`) |

*Per `ONMATCH-PH3-DOC-VERIFY-001` restrictions, no Figma components were created or repaired during this verification task.*

### 10.3 ISSUE-03 — Before / After Evidence Verification: **`VERIFIED LOCALLY / MISSING FROM GIT REPOSITORY`**
* **Local Visual Verification:** All **30 / 30** referenced PNG files (12 Before: `steps/2772`, `2773`, `2774`, `2775`, `2776`, `2777`, `2782`, `2785`, `2787`, `2795`, `2796`, `2800`; 18 After: `steps/2883`, `2884`, `2885`, `2886`, `2888`, `2898`, `2899`, `2900`, `2902`, `2903`, `2904`, `2905`, `2906`, `2909`, `2927`, `2928`, `2929`, `2930`) exist in the local Antigravity conversation brain cache (`C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\.system_generated\steps\*\media_0.png`), were visually inspected, and match their documented Figma Node IDs and stated Before/After states (`0` mismatches).
* **Repository Accessibility Gap (`MISSING` in `d:\onmatchweb`):** Because `d:\onmatchweb\steps` does not exist, **all 30 relative `steps/...` paths are inaccessible inside the Git repository**. Additionally, full-page composite After screenshots for `104:367` (`landing-page-mobile`) and `313:2571` (`product-page-mobile`) were not separately archived (only per-section After captures exist).

### 10.4 Remaining Actions / Blockers Before Formal Design Review
1. **Decision on `ISSUE-02` (Componentization):** Decide whether Formal Design Review accepts the verified standalone `FRAME` headers/drawers as visual Source of Truth, or requires a follow-up Figma editing authorization to convert `site-header-mobile / corporate` and `site-header-mobile / product` into reusable `COMPONENT_SET`s on Page `12:407` and swap Mobile/Tablet header frames to `INSTANCE`s.
2. **Evidence Archival (`ISSUE-03`):** If Formal Design Review requires self-contained repository artifacts rather than live Figma canvas inspection on `iWHmlWyC4FryNrnEu1nsew`, export/archive the 18 After PNGs (plus optional 12 Before PNGs and full-page `104:367` / `313:2571` composites) into an approved documentation image folder and update §6 links accordingly.
3. **Optional Footer Unification:** Optionally decide whether `contact-page-mobile` footer `309:1593` (`309:1577`/`309:1588`) should stay on its existing Contact footer component or later be consolidated onto `309:1067` (`309:1078`).

---

## 11. Confirmation of Zero Application Code & Figma Modifications (Stop Gate)

* **Zero** Figma canvas, layer, component, or variable modifications occurred during `ONMATCH-PH3-DOC-VERIFY-001`.
* **Zero** React, TypeScript, CSS, HTML, JavaScript, `package.json`, dependency, build configuration, `dist/`, or Git history modifications occurred.
* Approved Design Decisions **`DD-01` through `DD-05`** and **Phase 2 Gate C closure status** remain completely unchanged.
* Only `docs/reports/ONMATCH_Phase_3_Figma_Design_Update_Report.md` was updated to **Version `1.4`**.
* **STOPPING AT GATE:** Formal Design Review and Phase 3 Responsive Implementation remain **NOT AUTHORIZED** pending explicit user approval.
