# Apro — Real Estate Platform for Albania

> A full-stack, bilingual (Albanian 🇦🇱 / English 🇬🇧) real estate listing platform built with React, Tailwind CSS, and Lovable Cloud (Supabase).

| | URL |
|---|---|
| **Lovable Project** | [https://lovable.dev/projects/cd5ad9f6-89c3-4774-a9a2-043cc928322f](https://lovable.dev/projects/cd5ad9f6-89c3-4774-a9a2-043cc928322f) |
| **Live Preview** | [https://id-preview--cd5ad9f6-89c3-4774-a9a2-043cc928322f.lovable.app](https://id-preview--cd5ad9f6-89c3-4774-a9a2-043cc928322f.lovable.app) |

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Setup & Installation](#setup--installation)
6. [Database Schema](#database-schema)
7. [Authentication & Authorization](#authentication--authorization)
8. [Edge Functions](#edge-functions)
9. [Public Features](#public-features)
10. [Admin Panel](#admin-panel)
11. [Internationalization (i18n)](#internationalization-i18n)
12. [Design System](#design-system)
13. [API & Data Layer](#api--data-layer)
14. [File Storage](#file-storage)
15. [SEO](#seo)
16. [Unfinished Features & Next Steps](#unfinished-features--next-steps)

---

## Overview

Apro is a production-grade real estate listing platform targeting the Albanian market. It provides:

- **Public website** — Browse, search, filter, and view property listings
- **Admin panel** — Full CRUD for properties, user management, site settings
- **Bilingual UI** — Albanian (default) and English, switchable at runtime
- **Role-based access** — Admin and Editor roles with row-level security
- **Image management** — Upload property photos to cloud storage
- **Virtual tours** — Embed Matterport/360° tours via iframe
- **Google Maps** — Embed or link property locations without API keys

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                     Client (React SPA)              │
│                                                     │
│  ┌───────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Public    │  │ Admin    │  │ Shared Contexts  │  │
│  │ Pages     │  │ Panel    │  │ (Auth, Language)  │  │
│  └─────┬─────┘  └─────┬────┘  └────────┬─────────┘  │
│        │              │               │              │
│        └──────────┬───┘───────────────┘              │
│                   │                                  │
│          ┌────────▼────────┐                         │
│          │ Supabase Client │                         │
│          └────────┬────────┘                         │
└───────────────────┼──────────────────────────────────┘
                    │ HTTPS
┌───────────────────┼──────────────────────────────────┐
│              Lovable Cloud (Supabase)                │
│                   │                                  │
│  ┌────────────────┼────────────────────────────────┐ │
│  │                ▼                                │ │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────┐  │ │
│  │  │ Auth     │ │ PostgRES │ │ Storage        │  │ │
│  │  │ (email)  │ │ (REST)   │ │ (property-img) │  │ │
│  │  └──────────┘ └─────┬────┘ └────────────────┘  │ │
│  │                     │                           │ │
│  │              ┌──────▼──────┐                    │ │
│  │              │ PostgreSQL  │                    │ │
│  │              │ + RLS       │                    │ │
│  │              └─────────────┘                    │ │
│  │                                                 │ │
│  │  ┌──────────────────────────────────────────┐   │ │
│  │  │ Edge Functions (Deno)                    │   │ │
│  │  │  └─ admin-create-user                    │   │ │
│  │  └──────────────────────────────────────────┘   │ │
│  └─────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

### Data Flow

1. **Public visitors** → `properties` table (RLS allows SELECT where `status = 'active'`)
2. **Authenticated admins/editors** → Full CRUD on `properties`, `profiles`, `site_settings`
3. **Admin-only** → User creation via edge function, role management, property deletion

### Frontend architecture

- **Public site (Haven)** — All public-facing pages (Home, Listings, Property detail, Contact, 404) use the **Haven** design system and a shared **HavenShell** component (`src/components/HavenShell.tsx`). HavenShell provides the single nav and footer, so changes to the public chrome are made in one place. Layout hides the generic Navbar/Footer for these routes (`/`, `/contact`, `/properties`, `/property/*`).
- **Admin panel** — The admin area (`/admin/*`) uses a separate dark **Apro.Admin** UI (AdminLayout, sidebar, cards). It is intentionally not styled with Haven.
- **Route-based code splitting** — Page components (Index, Properties, PropertyDetail, Contact, NotFound, and all admin pages) are loaded with `React.lazy()`. The app wraps the router in `<Suspense>` with a simple “Loading…” fallback so the initial bundle stays smaller and navigation feels responsive.
- **404** — The catch-all route renders NotFound without Layout; NotFound itself wraps its content in HavenShell so the 404 page matches the rest of the public site.

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | React | 18.3 |
| Build | Vite | — |
| Styling | Tailwind CSS + shadcn/ui | — |
| Type Safety | TypeScript | — |
| Routing | React Router DOM | 6.30 |
| State/Data | TanStack React Query | 5.83 |
| Animation | Framer Motion | 12.35 |
| Backend | Lovable Cloud (Supabase) | — |
| Auth | Supabase Auth (email/password) | — |
| Database | PostgreSQL (via Supabase) | — |
| Edge Functions | Deno (Supabase Edge) | — |
| Storage | Supabase Storage | — |
| Icons | Lucide React | 0.462 |
| Fonts | Playfair Display + DM Sans | Google Fonts |

---

## Project Structure

```
├── index.html                     # Entry HTML with SEO meta tags
├── src/
│   ├── main.tsx                   # React entry point
│   ├── App.tsx                    # Route definitions
│   ├── index.css                  # Design tokens, fonts, utilities
│   │
│   ├── components/
│   │   ├── Layout.tsx             # Wrapper: hides Navbar/Footer on Haven routes
│   │   ├── HavenShell.tsx        # Public site chrome (Haven nav + footer)
│   │   ├── AdminLayout.tsx        # Admin sidebar layout (responsive)
│   │   ├── Navbar.tsx             # Generic navbar (non-Haven pages)
│   │   ├── Footer.tsx             # Generic site footer (non-Haven pages)
│   │   ├── HeroSection.tsx        # Homepage hero with search
│   │   ├── PropertyCard.tsx       # Property listing card
│   │   ├── FilterBar.tsx          # Search/filter/sort controls
│   │   ├── ProtectedRoute.tsx     # Auth guard for admin routes
│   │   ├── NavLink.tsx            # Navigation link component
│   │   └── ui/                    # shadcn/ui component library (50+ components)
│   │
│   ├── pages/
│   │   ├── Index.tsx              # Homepage (hero + featured properties)
│   │   ├── Properties.tsx         # Property listing with filters
│   │   ├── PropertyDetail.tsx     # Single property detail page
│   │   ├── Contact.tsx            # Contact form page
│   │   ├── NotFound.tsx           # 404 page
│   │   └── admin/
│   │       ├── AdminLogin.tsx     # Admin login page
│   │       ├── AdminDashboard.tsx # Stats overview
│   │       ├── AdminProperties.tsx# Property list management
│   │       ├── PropertyForm.tsx   # Create/edit property form
│   │       ├── AdminUsers.tsx     # User role management
│   │       └── AdminSettings.tsx  # Site settings, profile, defaults
│   │
│   ├── contexts/
│   │   ├── AuthContext.tsx        # Authentication state & methods
│   │   └── LanguageContext.tsx    # i18n locale state & t() function
│   │
│   ├── hooks/
│   │   ├── use-properties.ts     # React Query hooks for properties
│   │   ├── use-mobile.tsx        # Mobile viewport detection
│   │   └── use-toast.ts          # Toast notification hook
│   │
│   ├── data/
│   │   └── properties.ts         # Types, formatters, DB→Display mapper
│   │
│   ├── i18n/
│   │   └── translations.ts       # All UI strings (sq + en), amenity keys
│   │
│   ├── integrations/supabase/
│   │   ├── client.ts             # Auto-generated Supabase client
│   │   └── types.ts              # Auto-generated DB type definitions
│   │
│   └── lib/
│       └── utils.ts              # Utility functions (cn, etc.)
│
├── supabase/
│   ├── config.toml               # Supabase project config
│   └── functions/
│       └── admin-create-user/
│           └── index.ts          # Edge function for admin user creation
│
├── tailwind.config.ts            # Tailwind configuration with design tokens
├── vite.config.ts                # Vite build configuration
└── tsconfig.*.json               # TypeScript configurations
```

---

## Setup & Installation

### Prerequisites

- **Node.js** ≥ 18 (any OS: Linux, macOS, Windows)
- **npm**, **yarn**, or **bun** package manager
- A Lovable account (for Cloud backend) OR standalone Supabase project

### Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd apro

# 2. Install dependencies
npm install
# or: yarn install / bun install

# 3. Set environment variables
# Create .env file with:
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-anon-key>
VITE_SITE_URL=https://apro.al
VITE_PLAUSIBLE_DOMAIN=apro.al

# 4. Start dev server
npm run dev
# App runs at http://localhost:5173

# 5. Build for production
npm run build
# Output in ./dist

# 6. Preview production build
npm run preview
```

### Running Tests

```bash
npm run test
# or
npx vitest
```

---

## Database Schema

### Tables

#### `properties`

The central table storing all property listings.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `title` | text | — | No | Property title |
| `description` | text | `''` | No | Full description |
| `type` | text | `'apartment'` | No | Property type (`apartment`, `house`, `villa`, `land`) |
| `location` | text | `''` | No | City/area name |
| `address` | text | `''` | No | Street address |
| `square_meters` | integer | `0` | No | Area in m² |
| `rooms` | integer | `0` | No | Number of rooms |
| `bathrooms` | integer | `0` | No | Number of bathrooms |
| `floor` | integer | — | Yes | Floor number |
| `total_floors` | integer | — | Yes | Total floors in building |
| `price_original` | numeric | `0` | No | Listed price in EUR |
| `price_discounted` | numeric | — | Yes | Sale price (if discounted) |
| `amenities` | text[] | `'{}'` | Yes | Array of amenity tags |
| `photos` | text[] | `'{}'` | Yes | Array of photo URLs |
| `virtual_tour_url` | text | — | Yes | Matterport/360° embed URL |
| `google_maps_url` | text | — | Yes | Google Maps URL or embed URL |
| `is_featured` | boolean | `false` | No | Show on homepage |
| `status` | text | `'active'` | No | `active`, `sold`, `archived` |
| `views_count` | integer | `0` | No | View counter |
| `created_by` | uuid | — | Yes | User who created it |
| `created_at` | timestamptz | `now()` | No | Creation timestamp |
| `updated_at` | timestamptz | `now()` | No | Last update timestamp |
| `deleted_at` | timestamptz | — | Yes | Soft-delete marker |
| `category_id` | uuid | — | Yes | Optional category reference |

#### `categories`

Hierarchical property categories grouped by property type.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `name` | text | — | No | Category label |
| `parent_id` | uuid | — | Yes | Optional parent category |
| `type` | text | `'apartment'` | No | One of `apartment`, `house`, `villa`, `land` |
| `sort_order` | integer | `0` | No | Display order within a type |
| `created_at` | timestamptz | `now()` | No | Creation timestamp |

#### `profiles`

Stores additional user data linked to auth users.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `user_id` | uuid | — | No | References `auth.users(id)` |
| `full_name` | text | — | Yes | User's display name |
| `created_at` | timestamptz | `now()` | No | Creation timestamp |

#### `user_roles`

Role assignments for access control. Stored separately from profiles for security.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `user_id` | uuid | — | No | References `auth.users(id)` |
| `role` | app_role | — | No | `admin` or `editor` |
| `created_at` | timestamptz | `now()` | No | Assignment timestamp |

#### `site_settings`

Key-value store for site configuration (JSON values).

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `key` | text | — | No | Setting key (e.g. `site`, `property_defaults`) |
| `value` | jsonb | `'{}'` | No | Setting data as JSON |
| `updated_at` | timestamptz | `now()` | No | Last update |
| `updated_by` | uuid | — | Yes | User who last updated |

#### `contact_submissions`

Stores contact page submissions and property inquiries.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | uuid | `gen_random_uuid()` | No | Primary key |
| `name` | text | — | No | Sender name |
| `email` | text | — | No | Sender email |
| `phone` | text | — | Yes | Sender phone |
| `message` | text | — | No | Submitted message |
| `source` | text | `'contact'` | No | `contact` or `property_inquiry` |
| `property_id` | uuid | — | Yes | Optional property reference |
| `created_at` | timestamptz | `now()` | No | Submission timestamp |

### Enums

```sql
CREATE TYPE public.app_role AS ENUM ('admin', 'editor');
```

### Database Functions

| Function | Description |
|----------|-------------|
| `has_role(_user_id uuid, _role app_role)` | Returns boolean — checks if user has specific role. `SECURITY DEFINER` to avoid RLS recursion. |
| `is_admin_or_editor(_user_id uuid)` | Returns boolean — checks if user has either admin or editor role. `SECURITY DEFINER`. |
| `handle_new_user()` | Trigger function — auto-creates a `profiles` row when a new auth user signs up. |
| `update_updated_at_column()` | Trigger function — auto-updates `updated_at` on row modification. |
| `increment_property_views(_property_id uuid)` | Increments `views_count` by 1. `SECURITY DEFINER` to bypass RLS. |

### Row-Level Security (RLS)

All tables have RLS enabled. All policies are **PERMISSIVE**.

#### `properties`

| Policy | Command | Rule |
|--------|---------|------|
| Anyone can view active properties | SELECT | `status = 'active' AND deleted_at IS NULL` (public, no auth needed) |
| Admins/editors can view all properties | SELECT | `is_admin_or_editor(auth.uid())` |
| Admins/editors can insert properties | INSERT | `is_admin_or_editor(auth.uid())` |
| Admins/editors can update properties | UPDATE | `is_admin_or_editor(auth.uid())` |
| Admins can delete properties | DELETE | `has_role(auth.uid(), 'admin')` |

#### `categories`

| Policy | Command | Rule |
|--------|---------|------|
| Anyone can view categories | SELECT | `true` |
| Admins can insert categories | INSERT | `has_role(auth.uid(), 'admin')` |
| Admins can update categories | UPDATE | `has_role(auth.uid(), 'admin')` |
| Admins can delete categories | DELETE | `has_role(auth.uid(), 'admin')` |

#### `profiles`

| Policy | Command | Rule |
|--------|---------|------|
| Admins can view all profiles | SELECT | `has_role(auth.uid(), 'admin')` |
| Users can view own profile | SELECT | `auth.uid() = user_id` |
| Admins can insert profiles | INSERT | `has_role(auth.uid(), 'admin') OR auth.uid() = user_id` |
| Users can update own profile | UPDATE | `auth.uid() = user_id` |

#### `user_roles`

| Policy | Command | Rule |
|--------|---------|------|
| Admins can view all roles | SELECT | `has_role(auth.uid(), 'admin')` |
| Admins can insert roles | INSERT | `has_role(auth.uid(), 'admin')` |
| Admins can delete roles | DELETE | `has_role(auth.uid(), 'admin')` |

#### `site_settings`

| Policy | Command | Rule |
|--------|---------|------|
| Admins can manage site settings | ALL | `has_role(auth.uid(), 'admin')` |
| Editors can view site settings | SELECT | `is_admin_or_editor(auth.uid())` |

#### `contact_submissions`

| Policy | Command | Rule |
|--------|---------|------|
| Anyone can submit contact forms | INSERT | `true` for anon and authenticated callers |
| Admins/editors can view contact submissions | SELECT | `is_admin_or_editor(auth.uid())` |
| Admins can delete contact submissions | DELETE | `has_role(auth.uid(), 'admin')` |

---

## Authentication & Authorization

### Auth Flow

1. **Login** — Admin navigates to `/admin/login`, enters email + password
2. **Session** — Supabase Auth returns a JWT; stored in browser via `onAuthStateChange`
3. **Role fetch** — `AuthContext` queries `user_roles` table for the user's role
4. **Route guard** — `ProtectedRoute` component redirects unauthenticated users to `/admin/login`
5. **Logout** — Calls `supabase.auth.signOut()`, clears state

### Role Model

| Role | Capabilities |
|------|-------------|
| **Admin** | Full access: CRUD properties, manage users, delete properties, edit site settings, change passwords |
| **Editor** | Can create/edit properties, view site settings, update own profile. Cannot delete properties or manage users. |
| **Public** | Can view active property listings, view property details, submit contact forms |

### AuthContext API

```typescript
interface AuthContextType {
  user: User | null;          // Supabase User object
  session: Session | null;    // Active session
  role: "admin" | "editor" | null;
  loading: boolean;           // True during initial auth check
  signIn(email, password): Promise<{ error: string | null }>;
  signOut(): Promise<void>;
}
```

**Usage:**
```typescript
import { useAuth } from "@/contexts/AuthContext";

const { user, role, signIn, signOut } = useAuth();
```

---

## Edge Functions

### `admin-create-user`

**Purpose:** Create new users server-side using the Supabase Admin API, so the calling admin's session is preserved.

**Endpoint:** `POST /functions/v1/admin-create-user`

**Authentication:** Requires a valid JWT from an admin user.

**Request Body:**
```json
{
  "email": "editor@example.com",
  "password": "securepassword123",
  "full_name": "John Doe",
  "role": "editor"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "user_id": "a1b2c3d4-..."
}
```

**Error Responses:**

| Status | Body | Condition |
|--------|------|-----------|
| 401 | `{ "error": "Unauthorized" }` | Missing or invalid JWT |
| 403 | `{ "error": "Forbidden: admin only" }` | Caller is not an admin |
| 400 | `{ "error": "Missing required fields" }` | Missing email, password, or role |
| 400 | `{ "error": "<message>" }` | User creation failed (e.g. duplicate email) |
| 500 | `{ "error": "<message>" }` | Role assignment or server error |

**Internal Flow:**
1. Extract and validate JWT from Authorization header
2. Decode claims to get caller's user ID
3. Verify caller has `admin` role in `user_roles` table (using service role client)
4. Create user via `auth.admin.createUser()` with email confirmation
5. Insert role into `user_roles` table
6. Return the new user's ID

### Other deployed functions

All edge functions are configured with `verify_jwt = false` in `supabase/config.toml` because each function handles CORS preflight and, where required, validates the bearer token itself.

| Function | Auth | Purpose |
|----------|------|---------|
| `admin-update-user` | Admin JWT required | Updates a user's role and/or profile name. |
| `admin-delete-user` | Admin JWT required | Removes a user role by `role_id` or `user_id`. |
| `admin-properties` | Admin/editor JWT required | Creates and updates properties; admins can soft-delete properties. |
| `contact-submit` | Public | Inserts into `contact_submissions` and, when `RESEND_API_KEY` and `site_settings.key = 'site' -> contact_email` are set, sends a notification email. |

Required function environment variables:

| Variable | Used by | Notes |
|----------|---------|-------|
| `SUPABASE_URL` | All functions | Supabase project URL. |
| `SUPABASE_ANON_KEY` | `admin-create-user` | Used to validate JWT claims. |
| `SUPABASE_SERVICE_ROLE_KEY` | All functions | Used for admin/service operations; keep server-side only. |
| `RESEND_API_KEY` | `contact-submit` | Optional; when omitted, submissions are stored but no email is sent. |

---

## Public Features

### Homepage (`/`)

- **Hero section** with animated search bar, gradient background, and stats counters
- **Featured properties** grid — queries properties where `is_featured = true` and `status = 'active'`
- **CTA section** — Call-to-action banner linking to contact page

### Properties Listing (`/properties`)

- **Search** — Filter by title, location, or description (client-side)
- **Type filter** — All / Apartments / Homes
- **Sort options** — Price (asc/desc), Newest, Largest, Most Viewed
- **Price range slider** — 0 to 500,000 €
- **URL search params** — Supports `?q=<query>` from hero search

### Property Detail (`/property/:id`)

- **Photo gallery** — Main image with thumbnail selector
- **Property specs** — Type, rooms, bathrooms, area (m²), floor
- **Pricing** — Original price, discounted price with percentage badge, price per m²
- **Amenities** — Translated tags (15 supported amenities)
- **Virtual tour** — Iframe embed when `virtual_tour_url` is set
- **Google Maps** — Three modes:
  1. Embed URL → renders iframe directly
  2. Share link → renders as clickable link
  3. No URL → auto-generates embed from address/location
- **View counter** — Increments on first visit via `increment_property_views` RPC
- **Inquiry form** — Name, email, phone, message; submits through `contact-submit`.

### Contact Page (`/contact`)

- Contact information cards (address, phone, email)
- Contact form with name, email, phone, message fields
- Submissions are persisted in `contact_submissions` through the `contact-submit` edge function.

### 404 Page

- Custom not-found page with link back to homepage

---

## Admin Panel

### Access

Navigate to `/admin/login`. Only users with `admin` or `editor` roles can access.

### Layout

Responsive sidebar layout with:
- Desktop: Fixed 240px sidebar with nav items and user info
- Mobile: Hamburger menu with slide-out drawer and overlay

### Dashboard (`/admin`)

Statistics cards showing:
- Total properties count
- Active properties count
- Sold properties count
- Total views across all properties

Recent properties table (last 10) with title, location, price, and status badge.

### Properties Management (`/admin/properties`)

- **Search** — Filter by title or location
- **Status tabs** — All / Active / Sold / Archived (with counts)
- **Desktop view** — Full table with photo thumbnail, title+location, type, price, status, actions
- **Mobile view** — Compact card layout with thumbnail
- **Actions:**
  - ✏️ Edit → navigates to `/admin/properties/:id`
  - 🗑️ Delete → confirmation dialog (admin only)
- **Add Property** → navigates to `/admin/properties/new`

### Property Form (`/admin/properties/new` or `/admin/properties/:id`)

Multi-section animated form with five collapsible sections:

1. **Basic Info** — Title*, description*, type, status, location*, address
2. **Details** — Square meters, rooms, bathrooms, floor
3. **Price** — Original price*, discounted price, Google Maps URL (with step-by-step embed helper), Virtual Tour URL, featured toggle
4. **Photos** — Upload to cloud storage (multi-file) or add by URL, remove individual photos, thumbnail grid with index overlay
5. **Amenities** — Toggle chips for 15 predefined amenities (translated via i18n)

### User Management (`/admin/users`) — Admin Only

- Lists all users with assigned roles (from `user_roles` joined with `profiles`)
- **Add User** form: Name, email, password, role (Admin/Editor)
  - Uses `admin-create-user` edge function (server-side creation)
  - Admin session stays intact after creating users
- **Remove role** — Delete button per user (cannot remove own role)
- Displays truncated user ID for reference

### Settings (`/admin/settings`)

Three tabs:

1. **Site** (admin only to edit, editors can view) — Site name, contact email/phone, address, Facebook URL, Instagram URL, WhatsApp number
2. **Profile** (all roles) — Update display name, change password with confirmation
3. **Property Defaults** (admin only) — Default status, default type, currency (EUR/USD/ALL with auto-symbol mapping), price symbol

Settings are stored in the `site_settings` table as JSONB values under keys `site` and `property_defaults`.

---

## Internationalization (i18n)

### Implementation

- Custom lightweight i18n system (no external library dependency)
- Two locales: `sq` (Albanian, default) and `en` (English)
- Locale persisted in `localStorage` under key `locale`
- Toggle button in navbar (Globe icon showing opposite locale)

### Architecture

```
src/i18n/translations.ts     # All translation keys + {sq, en} values
src/contexts/LanguageContext  # Provider with locale state + t() lookup
```

### Usage

```typescript
import { useLanguage } from "@/contexts/LanguageContext";

const { t, locale, setLocale } = useLanguage();

// In JSX:
<h1>{t("hero_title_1")}</h1>
<button onClick={() => setLocale(locale === "sq" ? "en" : "sq")}>
  {locale === "sq" ? "EN" : "SQ"}
</button>
```

### Translation Coverage

| Section | Approximate Key Count |
|---------|-----------------------|
| Navigation & Hero | 10 |
| Homepage | 6 |
| Properties & Filters | 12 |
| Property Detail | 10 |
| Contact | 8 |
| Footer & 404 | 6 |
| Admin Panel | 35+ |
| Property Form | 25+ |
| Settings | 15+ |
| Amenities | 15 |
| **Total** | **~145 keys** |

### Amenity Translation Mapping

Amenities are stored in Albanian in the database. The `AMENITY_KEYS` record maps database values to translation keys:

```typescript
"Ballkon"   → amenity_balcony   → { sq: "Ballkon", en: "Balcony" }
"Pishinë"   → amenity_pool      → { sq: "Pishinë", en: "Pool" }
"Garazh"    → amenity_garage     → { sq: "Garazh", en: "Garage" }
// ... 15 amenities total
```

---

## Design System

### Typography

| Usage | Font | CSS Variable |
|-------|------|-------------|
| Headings, display text | Playfair Display | `--font-display` |
| Body text, UI elements | DM Sans | `--font-body` |

### Color Palette (Light / Dark)

| Token | Light Mode | Dark Mode | Usage |
|-------|-----------|-----------|-------|
| `--background` | Cool white `210 20% 98%` | Dark navy `222 30% 8%` | Page background |
| `--foreground` | Dark navy `220 30% 12%` | Light gray `210 20% 92%` | Body text |
| `--primary` | Deep navy `220 60% 20%` | Gold `38 75% 55%` | Brand primary |
| `--accent` | Gold `38 75% 55%` | Gold `38 75% 55%` | CTAs, highlights |
| `--card` | White `0 0% 100%` | Dark card `222 25% 12%` | Card backgrounds |
| `--muted` | Light gray `210 15% 95%` | Dark gray `222 20% 18%` | Secondary backgrounds |
| `--destructive` | Red `0 72% 51%` | Dark red `0 62.8% 30.6%` | Delete, errors |
| `--success` | Green `152 60% 42%` | Same | Active status badges |
| `--gold` | `38 75% 55%` | Same | Accent alias |
| `--navy` | `220 60% 20%` | Same | Brand navy |

### Custom Utilities

| Class | Description |
|-------|-------------|
| `.text-gradient-gold` | Gold gradient text effect |
| `.bg-gradient-navy` | Navy gradient background |
| `.bg-gradient-hero` | Multi-stop hero section gradient |
| `.font-display` | Playfair Display font family |
| `.font-body` | DM Sans font family |

### Shadow Tokens

| Token | Usage |
|-------|-------|
| `--shadow-card` | Default card elevation |
| `--shadow-card-hover` | Elevated card on hover |
| `--shadow-hero` | Deep shadow for hero CTA button |

---

## API & Data Layer

### Supabase Client

```typescript
import { supabase } from "@/integrations/supabase/client";
```

The client is auto-configured with project URL and anon key. **Do not edit `client.ts` or `types.ts` manually** — they are auto-generated.

### React Query Hooks

Located in `src/hooks/use-properties.ts`:

| Hook | Query Key | Description |
|------|-----------|-------------|
| `useActiveProperties()` | `["properties", "active"]` | All properties with `status = 'active'`, newest first |
| `useFeaturedProperties()` | `["properties", "featured"]` | Active + featured properties, newest first |
| `useProperty(id)` | `["properties", id]` | Single property by ID (enabled only when `id` is truthy) |

### Data Transformation

Database rows use `snake_case`. The `toDisplay()` function in `src/data/properties.ts` converts to `camelCase` for component consumption:

```typescript
// Input (DB row):  { price_original, square_meters, is_featured, views_count }
// Output (display): { priceOriginal, squareMeters, isFeatured, viewsCount }
```

### Helper Functions

```typescript
formatPrice(185000)                    // → "185.000 €"
getDiscountPercent(185000, 165000)     // → 11
```

---

## File Storage

### Bucket: `property-images`

| Property | Value |
|----------|-------|
| **Name** | `property-images` |
| **Public** | Yes (publicly accessible URLs) |
| **Accepted types** | All image formats (`image/*`) |
| **Path format** | `{random-uuid}.{extension}` |

### Upload Flow

1. User selects file(s) in the property form upload widget
2. Each file is uploaded to the `property-images` bucket with a UUID-based filename
3. The public URL is retrieved via `getPublicUrl()` and appended to the property's `photos` array
4. Photos can alternatively be added by pasting an external URL
5. Photos can be removed individually from the form (updates the array, does not delete from storage)

---

## SEO

### Meta Tags (`index.html`)

```html
<title>Apro - Real Estate Albania</title>
<meta name="description" content="Discover premium apartments, villas, and
  commercial properties for sale and rent across Albania.
  Browse listings in Tirana, Durrës, Vlorë, and more." />
<meta property="og:title" content="Apro - Real Estate Albania" />
<meta property="og:description" content="Discover premium apartments, villas,
  and commercial properties for sale and rent across Albania." />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Apro - Real Estate Albania" />
```

### Additional SEO Features

- Semantic HTML structure with single `<h1>` per page
- `<img>` tags include `alt` attributes derived from property titles
- Lazy loading on images and iframes (`loading="lazy"`)
- Responsive viewport meta tag
- `robots.txt` present at `/robots.txt`
- `favicon.ico` present at `/favicon.ico`

---

## Unfinished Features & Next Steps

### 1. Contact Submission Review UI
**Status:** Backend persistence is implemented.  
**Current behavior:** Contact and property inquiry forms submit through `contact-submit`, which stores rows in `contact_submissions` and can send email notifications via Resend. There is not yet an admin UI for reviewing submissions.
**Recommended next step:** Add an admin submissions page for filtering, reading, and deleting `contact_submissions` rows.

### 2. Leaked Password Protection
**Status:** Local config enforces `minimum_password_length = 8`; leaked password protection may require platform-level activation.  
**Recommended next step:** Verify enforcement via the Lovable Cloud backend settings.

### 3. Contact Information Placeholders
**Status:** Footer and contact page contain placeholder data.  
**Current value:** Phone shows `+355 69 XXX XXXX`.  
**Recommended next step:** Replace with real business contact information before public launch.

### 4. Dynamic Site Settings Integration
**Status:** Settings are saveable in the admin panel but not consumed by public pages.  
**Current behavior:** Footer and contact page use hardcoded values. The `site_settings` table stores configuration but public components don't read from it.  
**Recommended next step:** Create a `useSiteSettings()` hook and wire it into footer, contact page, and meta tags.

### 5. Public Property Type Labels
**Status:** Database and admin forms support `apartment`, `house`, `villa`, and `land`.  
**Current behavior:** Some public listing card labels still collapse non-apartment types to the generic home label.
**Recommended next step:** Share the full type-label mapping used by property detail pages with listing cards and admin tables.

### 6. Dark Mode Toggle
**Status:** Dark mode CSS variables are fully defined in `index.css`.  
**Current behavior:** Dark mode activates based on system preference (via `next-themes` dependency), but there is no manual toggle in the UI.  
**Recommended next step:** Add a sun/moon toggle button to the navbar.

### 7. Password Reset Flow
**Status:** Not implemented.  
**Current behavior:** No "Forgot Password" link exists on the admin login page.  
**Recommended next step:** Add a forgot password form calling `supabase.auth.resetPasswordForEmail()` and create a `/reset-password` route/page.

### 8. Email Notifications
**Status:** Not implemented.  
**Current behavior:** No emails are sent for contact form submissions, property inquiries, or account events.  
**Recommended next step:** Create an edge function integrating a transactional email service (e.g., Resend, SendGrid) for inquiry notifications.

---

*Built with [Lovable](https://lovable.dev) • © 2026 Apro Real Estate*
