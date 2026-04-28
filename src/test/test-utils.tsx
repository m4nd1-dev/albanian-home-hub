import { ReactElement } from "react";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";

export const supabaseMock = () => globalThis.__supabaseMock;
export const toastMock = () => globalThis.__toastMock;

export const adminUser = { id: "admin-user", email: "admin@example.com" };

export const editorUser = { id: "editor-user", email: "editor@example.com" };

export const categories = [
  { id: "cat-apartment", name: "City Apartments", parent_id: null, type: "apartment", sort_order: 1 },
  { id: "cat-villa", name: "Luxury Villas", parent_id: null, type: "villa", sort_order: 2 },
  { id: "cat-land", name: "Land Parcels", parent_id: null, type: "land", sort_order: 3 },
];

export const propertyRows = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Central Apartment",
    description: "Bright apartment near Skanderbeg Square",
    type: "apartment",
    location: "Tirana",
    address: "Rruga e Durresit",
    square_meters: 92,
    rooms: 2,
    bathrooms: 1,
    floor: 4,
    total_floors: 8,
    price_original: 120000,
    price_discounted: null,
    amenities: ["Parking", "Ballkon"],
    photos: ["https://example.com/apartment-1.jpg", "https://example.com/apartment-2.jpg"],
    is_featured: true,
    status: "active",
    views_count: 15,
    created_at: "2026-04-20T10:00:00.000Z",
    updated_at: "2026-04-20T10:00:00.000Z",
    deleted_at: null,
    created_by: "admin-user",
    category_id: "cat-apartment",
    google_maps_url: "https://maps.google.com/?q=Tirana",
    virtual_tour_url: "https://example.com/tour",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Coastal Villa",
    description: "Sea view villa with private garden",
    type: "villa",
    location: "Vlore",
    address: "Lungomare",
    square_meters: 240,
    rooms: 5,
    bathrooms: 3,
    floor: null,
    total_floors: null,
    price_original: 310000,
    price_discounted: 295000,
    amenities: ["Kopsht", "Pishinë"],
    photos: ["https://example.com/villa-1.jpg", "https://example.com/villa-2.jpg"],
    is_featured: false,
    status: "active",
    views_count: 45,
    created_at: "2026-04-22T10:00:00.000Z",
    updated_at: "2026-04-22T10:00:00.000Z",
    deleted_at: null,
    created_by: "admin-user",
    category_id: "cat-villa",
    google_maps_url: null,
    virtual_tour_url: null,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Mountain Land",
    description: "Buildable land near the national road",
    type: "land",
    location: "Korce",
    address: "Dardhe",
    square_meters: 1200,
    rooms: 1,
    bathrooms: 0,
    floor: null,
    total_floors: null,
    price_original: 45000,
    price_discounted: null,
    amenities: [],
    photos: [],
    is_featured: false,
    status: "active",
    views_count: 4,
    created_at: "2026-04-18T10:00:00.000Z",
    updated_at: "2026-04-18T10:00:00.000Z",
    deleted_at: null,
    created_by: "admin-user",
    category_id: "cat-land",
    google_maps_url: null,
    virtual_tour_url: null,
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Sold Lake House",
    description: "Archived lake home",
    type: "house",
    location: "Pogradec",
    address: "Lake road",
    square_meters: 160,
    rooms: 4,
    bathrooms: 2,
    floor: null,
    total_floors: null,
    price_original: 180000,
    price_discounted: null,
    amenities: ["Garazh"],
    photos: [],
    is_featured: false,
    status: "sold",
    views_count: 31,
    created_at: "2026-04-12T10:00:00.000Z",
    updated_at: "2026-04-12T10:00:00.000Z",
    deleted_at: null,
    created_by: "admin-user",
    category_id: null,
    google_maps_url: null,
    virtual_tour_url: null,
  },
];

export const validPropertyId = propertyRows[0].id;

export const makeProperty = (overrides: Partial<(typeof propertyRows)[number]> = {}) => ({
  ...propertyRows[0],
  ...overrides,
});

export const makeCategory = (overrides: Partial<(typeof categories)[number]> = {}) => ({
  ...categories[0],
  ...overrides,
});

type QueryResult = { data?: unknown; error?: unknown };

const result = (value: QueryResult) => ({
  then: (resolve: (value: QueryResult) => unknown) => Promise.resolve(resolve(value)),
});

const createTableQuery = (table: string, data: Record<string, unknown>) => {
  const query: Record<string, unknown> = {};
  const filters: Array<{ column: string; value: unknown }> = [];
  const rows = () => (Array.isArray(data[table]) ? (data[table] as Record<string, unknown>[]) : []);
  const filteredRows = () =>
    rows().filter((row) => filters.every((filter) => row[filter.column] === filter.value));
  const resolveData = () => ({ data: filters.length > 0 ? filteredRows() : data[table] ?? [], error: null });
  const chain = () => query;

  Object.assign(query, {
    select: chain,
    eq: vi.fn((column: string, value: unknown) => {
      filters.push({ column, value });
      return query;
    }),
    is: chain,
    order: chain,
    update: vi.fn(() => query),
    insert: vi.fn(() => result({ data: null, error: null })),
    delete: vi.fn(() => query),
    single: vi.fn(() => result({ data: filteredRows()[0] ?? rows()[0] ?? null, error: null })),
    maybeSingle: vi.fn(() => result({ data: filteredRows()[0] ?? (filters.length ? null : rows()[0] ?? null), error: null })),
    then: (resolve: (value: QueryResult) => unknown) => Promise.resolve(resolve(resolveData())),
  });

  return query;
};

export const setupSupabase = ({
  authenticated = false,
  role = "admin",
  overrides = {},
}: {
  authenticated?: boolean;
  role?: "admin" | "editor" | null;
  overrides?: Record<string, unknown>;
} = {}) => {
  const data = {
    properties: propertyRows,
    categories,
    user_roles: role ? [{ user_id: adminUser.id, role }] : [],
    site_settings: [
      {
        key: "site",
        value: {
          site_name: "Apro",
          hero_property_id: propertyRows[0].id,
          contact_email: "info@apro.al",
          contact_phone: "+355 69 000 0000",
          address: "Tirana",
        },
      },
      { key: "property_defaults", value: { default_status: "active", default_type: "apartment", currency: "EUR", price_label: "€" } },
    ],
    profiles: [{ full_name: "Admin User" }],
    ...overrides,
  };

  const supabase = supabaseMock();
  supabase.from.mockImplementation((table: string) => createTableQuery(table, data));
  supabase.rpc.mockResolvedValue({ data: null, error: null });
  supabase.functions.invoke.mockResolvedValue({ data: { ok: true }, error: null });
  supabase.auth.getSession.mockImplementation(() =>
    Promise.resolve({ data: { session: authenticated ? { user: adminUser } : null } }),
  );
  supabase.auth.onAuthStateChange.mockImplementation((_callback: unknown) => ({
    data: { subscription: { unsubscribe: vi.fn() } },
  }));
  supabase.auth.signInWithPassword.mockResolvedValue({ error: null });
  supabase.auth.signOut.mockResolvedValue({ error: null });
  supabase.auth.updateUser.mockResolvedValue({ error: null });
  supabase.storage.from.mockReturnValue({
    upload: vi.fn().mockResolvedValue({ error: null }),
    getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: "https://example.com/upload.jpg" } }),
  });
};

export const renderWithProviders = (
  ui: ReactElement,
  {
    route = "/",
    authenticated = false,
    role = "admin",
    setup = true,
  }: { route?: string; authenticated?: boolean; role?: "admin" | "editor" | null; setup?: boolean } = {},
) => {
  if (setup) setupSupabase({ authenticated, role });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  window.history.pushState({}, "Test page", route);
  localStorage.setItem("locale", "en");

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </LanguageProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};

export const renderWithQueryProviders = (
  ui: ReactElement,
  {
    route = "/",
    setup = true,
    authenticated = false,
    role = "admin",
  }: { route?: string; setup?: boolean; authenticated?: boolean; role?: "admin" | "editor" | null } = {},
) => {
  if (setup) setupSupabase({ authenticated, role });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  window.history.pushState({}, "Test page", route);
  localStorage.setItem("locale", "en");

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>{ui}</LanguageProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};

export const renderWithAuth = (
  ui: ReactElement,
  {
    route = "/",
    authenticated = false,
    role = "admin",
    setup = true,
  }: { route?: string; authenticated?: boolean; role?: "admin" | "editor" | null; setup?: boolean } = {},
) => {
  if (setup) setupSupabase({ authenticated, role });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  localStorage.setItem("locale", "en");

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};

export const renderWithAuthAndQuery = (
  ui: ReactElement,
  { route = "/", authenticated = false, role = "admin", setup = true }: { route?: string; authenticated?: boolean; role?: "admin" | "editor" | null; setup?: boolean } = {},
) => {
  if (setup) setupSupabase({ authenticated, role });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  localStorage.setItem("locale", "en");

  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <AuthProvider>{ui}</AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
};

export const RouteProbe = () => {
  return (
    <Routes>
      <Route path="/admin/login" element={<div>Admin login destination</div>} />
      <Route path="/properties" element={<div>Listings destination</div>} />
      <Route path="/property/:id" element={<div>Property detail destination</div>} />
    </Routes>
  );
};
