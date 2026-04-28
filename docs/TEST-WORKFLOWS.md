# Test Workflows — Haven UI & Modern Practices

Use these checklists to verify the Haven UI alignment and lazy-loading changes. Run the app locally with `npm run dev` and open `http://localhost:5173`.

---

## 1. HavenShell and public pages (shared nav/footer)

| Step | Action | Expected |
|------|--------|----------|
| 1.1 | Open **Home** (`/`) | Haven nav (HAVEN logo, Home / Listings / Contact, “Book a Viewing”), then hero + content, then Haven footer (logo, tagline, Discover / Company / Connect, copyright). |
| 1.2 | Click **Listings** in nav | URL `/properties`. “Listings” link has active state (e.g. underlined/highlighted). Same nav and footer as home. |
| 1.3 | Click **Contact** in nav | URL `/contact`. “Contact” link active. Same nav and footer. |
| 1.4 | Click **Home** in nav | URL `/`. “Home” link active. Same nav and footer. |
| 1.5 | Click **Book a Viewing** | Navigates to `/contact`. |
| 1.6 | From footer, click **Buy a Home**, **Rent a Home**, **Contact** | Each goes to `/properties` or `/contact` as intended. |

**Pass:** All public pages use the same Haven nav and footer; active nav link matches the current page.

---

## 2. Property detail page (Haven design)

| Step | Action | Expected |
|------|--------|----------|
| 2.1 | Go to **Listings** (`/properties`) | List of properties (or empty state). |
| 2.2 | Click a **property card** (or open `/property/<any-valid-id>`) | URL `/property/:id`. Page has Haven nav (Listings active) and Haven footer. Main content: back link “← Back to properties”, large image gallery, thumbnails (if multiple photos), location + views, title, meta chips (type, rooms, baths, m², floor), description, amenities, virtual tour if present, map, and right sidebar with price and inquiry form. All use Haven typography/colors (cream, sand, gold). |
| 2.3 | Click **← Back to properties** | Returns to `/properties`. |
| 2.4 | Open `/property/non-existent-uuid` | Same Haven shell; message like “Property not found” and link back to listings (Haven-styled). |
| 2.5 | Resize to mobile width | Detail layout stacks: gallery on top, then content, then sidebar (no longer sticky). Nav may collapse to hamburger if implemented. |

**Pass:** Property detail and its loading/not-found states use HavenShell and Haven styles; back link works; layout is responsive.

---

## 3. 404 page (Haven design)

| Step | Action | Expected |
|------|--------|----------|
| 3.1 | Open a non-existent route, e.g. `/some-random-page` | URL unchanged. Haven nav and footer visible. Center content: eyebrow “Page not found”, large “404” title, short message (e.g. “Faqja nuk u gjet” / “Page not found”), and a CTA link (e.g. “Return to Home”) in Haven style (gold outline/button). |
| 3.2 | Click the **Return to Home** (or equivalent) link | Navigates to `/`. |

**Pass:** 404 uses HavenShell and Haven-styled content; CTA returns to home.

---

## 4. Layout: no generic nav/footer on public routes

| Step | Action | Expected |
|------|--------|----------|
| 4.1 | Visit `/`, `/properties`, `/property/:id`, `/contact` | On every URL, only Haven nav and footer appear. No second/different navbar or footer (e.g. no old “Apro”/generic Navbar/Footer). |
| 4.2 | Visit `/admin/login` | Different layout: no Haven shell; login form visible (admin UI). |
| 4.3 | Log in and go to `/admin` or `/admin/properties` | Admin sidebar layout; no Haven nav/footer. |

**Pass:** Public routes use only Haven chrome; admin routes use only admin UI.

---

## 5. Lazy loading (code splitting)

| Step | Action | Expected |
|------|--------|----------|
| 5.1 | Open DevTools → Network, enable “Disable cache”. Reload `/`. | Initial load fetches main bundle and likely one or more chunk JS files (e.g. `Index-*.js` or similar). Not all page chunks load at once. |
| 5.2 | From home, click **Listings** | New request(s) for listing page chunk(s) when navigating. Brief “Loading…” possible on slow throttling. |
| 5.3 | Click a property to open detail | New request(s) for PropertyDetail chunk. |
| 5.4 | Navigate to **Contact** | New request(s) for Contact chunk if not yet loaded. |
| 5.5 | Go to `/admin/login` | New request(s) for admin-related chunks. |
| 5.6 | (Optional) Throttle network to “Slow 3G”, navigate between Home / Listings / Contact / Property | “Loading…” fallback appears briefly while chunk loads, then page content. |

**Pass:** Route changes trigger loading of separate chunks; Suspense fallback appears when loading is slow.

---

## 6. Regression: existing flows still work

| Step | Action | Expected |
|------|--------|----------|
| 6.1 | **Listings:** use search, type filter, max price, sort | Results update; filters work. |
| 6.2 | **Property detail:** submit inquiry form | Success toast; form clears (or expected behavior). |
| 6.3 | **Contact:** submit form | Success toast (or expected behavior). |
| 6.4 | **Admin:** log in, open Dashboard, Properties, Users, Settings | All load and display; no console errors. |
| 6.5 | **Admin:** create/edit a property, upload photo, save | Save succeeds; list/detail show new/updated data. |
| 6.6 | **Language toggle** (if on a page that has it) | Language switches; Haven and admin pages still render correctly. |

**Pass:** No regressions in filters, forms, admin CRUD, or i18n.

---

## 7. Manual browser QA matrix

Run this matrix after `npm run dev` or against `npm run preview` for release checks.

| Area | Desktop (>=1280px) | Tablet (~768px) | Mobile (~390px) |
|------|---------------------|-----------------|-----------------|
| Home → Listings → Detail | Navigate from `/` to `/properties`, open a property detail, then use the back link. | Repeat and confirm filter controls wrap cleanly. | Repeat through the hamburger/mobile layout; content should not overflow horizontally. |
| Listings filters | Search, type, category, max price, and sort all update visible cards. | Repeat with touch-sized controls. | Repeat; range controls and selects remain usable. |
| Property detail | Gallery thumbnails swap hero image; inquiry form submits and clears on success. | Detail columns stack acceptably. | Gallery, meta, map, and form stack without clipped content. |
| Contact form | Required fields block empty submit; success and failure toasts are visible. | Repeat. | Repeat with virtual keyboard open. |
| Admin login + CRUD | Log in, create/edit/delete a property, manage categories, and save settings. | Confirm admin sidebar/header remains usable. | Confirm mobile admin menu opens/closes and CRUD forms remain usable. |

### Language pass

Repeat the Home → Listings → Detail and Contact form paths with:

- `SQ` selected.
- `EN` selected.

**Expected:** Labels, empty states, validation labels, nav/footer text, and admin headings switch language without layout breaks.

### Light/dark pass

If dark mode is enabled by the runtime or browser/theme provider, repeat the Home, Listings, Detail, Contact, and Admin Settings pages in both appearances.

**Expected:** Text contrast remains readable, form controls and cards retain visible borders/focus states, and toasts remain legible.

---

## 8. Quick smoke (minimal run)

If you need a fast check:

1. **Home** (`/`) → Haven nav + hero + footer.
2. **Listings** (`/properties`) → Haven nav + filters/list + footer.
3. **Property** (`/property/<id>`) → Haven nav + detail layout + footer.
4. **404** (`/anything-fake`) → Haven nav + 404 message + footer.
5. **Admin** (`/admin/login` then `/admin`) → Admin UI, no Haven chrome.

---

## Running automated tests

- **Unit/component tests:**  
  `npm run test` (Vitest).  
  Use `npm run test:watch` for watch mode.

- **Lint:**  
  `npm run lint`

- **Build:**  
  `npm run build`  
  Then `npm run preview` to serve `dist` and re-run the workflows above against the production build.

---

## Summary

| Workflow | Focus |
|----------|--------|
| 1. HavenShell & public pages | Shared nav/footer and active state on Home, Listings, Contact |
| 2. Property detail | Haven shell, detail layout, back link, loading/not-found states |
| 3. 404 | Haven shell and styled 404 content + CTA |
| 4. Layout | No generic nav/footer on public routes; admin separate |
| 5. Lazy loading | Chunk requests on navigation; Loading fallback when slow |
| 6. Regression | Filters, forms, admin, i18n unchanged |
| 7. Manual browser QA matrix | Responsive, language, and light/dark browser checks |
| 8. Quick smoke | Short path through main routes |

Use workflows 1–4 and 7 for a focused check of the new Haven UI; add 5 and 6 for a full pass.
