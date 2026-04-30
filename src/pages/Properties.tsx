import { useState, useMemo, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { List, Map, SlidersHorizontal, X } from "lucide-react";
import { useActiveProperties } from "@/hooks/use-properties";
import { useCategories } from "@/hooks/use-categories";
import { useLanguage } from "@/contexts/LanguageContext";
import { PropertyDisplay, formatPrice } from "@/data/properties";
import HavenShell from "@/components/HavenShell";
import PropertyCard, { PropertyCardSkeleton } from "@/components/PropertyCard";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const PRICE_MIN = 0;
const PRICE_MAX = 500000;
const PRICE_STEP = 5000;
type ViewMode = "list" | "map";

const Properties = () => {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [type, setType] = useState(params.get("type") || "all");
  const [sort, setSort] = useState("price-asc");
  const [minPrice, setMinPrice] = useState(
    params.get("minPrice") ? Number(params.get("minPrice")) : PRICE_MIN
  );
  const [maxPrice, setMaxPrice] = useState(
    params.get("maxPrice") ? Number(params.get("maxPrice")) : PRICE_MAX
  );
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { t } = useLanguage();

  const { data: properties = [], isLoading } = useActiveProperties();
  useScrollReveal(".haven-home");

  const { data: categories = [] } = useCategories();
  const normalizedType = type === "all" ? "all" : type === "home" ? "house" : type;
  const visibleCategories = normalizedType === "all"
    ? categories
    : categories.filter((category) => category.type === normalizedType);

  const filtered = useMemo<PropertyDisplay[]>(() => {
    let list = [...properties];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (type !== "all") {
      if (type === "house") {
        list = list.filter((p) => p.type === "house" || p.type === "home");
      } else {
        list = list.filter((p) => p.type === type);
      }
    }
    if (category !== "all") {
      list = list.filter((p) => p.categoryId === category);
    }
    list = list.filter((p) => {
      const price = p.priceDiscounted || p.priceOriginal;
      return price >= minPrice && price <= maxPrice;
    });

    list.sort((a, b) => {
      const priceA = a.priceDiscounted || a.priceOriginal;
      const priceB = b.priceDiscounted || b.priceOriginal;
      switch (sort) {
        case "price-asc": return priceA - priceB;
        case "price-desc": return priceB - priceA;
        case "newest": return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "largest": return b.squareMeters - a.squareMeters;
        case "most-viewed": return b.viewsCount - a.viewsCount;
        default: return 0;
      }
    });

    return list;
  }, [properties, search, type, sort, minPrice, maxPrice, category]);

  const minPercent = ((minPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const maxPercent = ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const handleMinPriceChange = (value: number) => {
    setMinPrice(Math.min(value, maxPrice - PRICE_STEP));
  };

  const handleMaxPriceChange = (value: number) => {
    setMaxPrice(Math.max(value, minPrice + PRICE_STEP));
  };

  const resetFilters = () => {
    setSearch("");
    setType("all");
    setCategory("all");
    setSort("price-asc");
    setMinPrice(PRICE_MIN);
    setMaxPrice(PRICE_MAX);
  };

  const quickFilters = [
    { key: "tirana", label: "Tirana", action: () => setSearch("Tirana") },
    { key: "apartment", label: t("type_apartment"), action: () => setType("apartment") },
    { key: "villa", label: t("type_villa"), action: () => setType("villa") },
    { key: "under-100", label: t("quick_under_100k"), action: () => { setMinPrice(PRICE_MIN); setMaxPrice(100000); } },
    { key: "under-200", label: t("quick_under_200k"), action: () => { setMinPrice(PRICE_MIN); setMaxPrice(200000); } },
  ];

  const activeFilters = [
    search && { key: "search", label: `${t("filter_search_label")}: ${search}`, clear: () => setSearch("") },
    type !== "all" && {
      key: "type",
      label: `${t("filter_type")}: ${type === "apartment" ? t("type_apartment") : t(type === "villa" ? "type_villa" : type === "land" ? "type_land" : "type_house")}`,
      clear: () => setType("all"),
    },
    category !== "all" && {
      key: "category",
      label: `${t("filter_category")}: ${categories.find((cat) => cat.id === category)?.name || category}`,
      clear: () => setCategory("all"),
    },
    (minPrice !== PRICE_MIN || maxPrice !== PRICE_MAX) && {
      key: "price",
      label: `${t("filter_price_range")}: ${formatPrice(minPrice)} - ${maxPrice >= PRICE_MAX ? t("filter_max") : formatPrice(maxPrice)}`,
      clear: () => {
        setMinPrice(PRICE_MIN);
        setMaxPrice(PRICE_MAX);
      },
    },
  ].filter(Boolean) as Array<{ key: string; label: string; clear: () => void }>;

  useEffect(() => {
    if (category === "all") return;
    const stillVisible = visibleCategories.some((cat) => cat.id === category);
    if (!stillVisible) setCategory("all");
  }, [category, visibleCategories]);

  return (
    <HavenShell activeNav="listings">
      <Helmet>
        <title>{t("meta_properties_title")}</title>
        <meta name="description" content={t("meta_properties_description")} />
        <meta property="og:title" content={t("meta_properties_title")} />
        <meta property="og:description" content={t("meta_properties_description")} />
      </Helmet>
      {/* LISTINGS HEADER + FILTERS */}
      <section className="section listings-main haven-reveal">
        <header className="section-hdr">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              {t("nav_properties")}
            </div>
            <h1 className="section-title">
              {t("filter_all")} <em>{t("nav_properties")}</em>
            </h1>
          </div>
          <p className="results-count">
            {filtered.length} {t("properties_count")}
          </p>
        </header>

        <div className="listings-toolbar">
          <div className="quick-filter-row" aria-label={t("quick_filters_label")}>
            {quickFilters.map((filter) => (
              <button key={filter.key} type="button" className="quick-filter-chip" onClick={filter.action}>
                {filter.label}
              </button>
            ))}
          </div>
          <div className="view-toggle" aria-label={t("view_mode_label")}>
            <button
              type="button"
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
            >
              <List size={15} /> {t("view_list")}
            </button>
            <button
              type="button"
              className={viewMode === "map" ? "active" : ""}
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
            >
              <Map size={15} /> {t("view_map")}
            </button>
          </div>
          <button type="button" className="mobile-filter-toggle" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={16} /> {t("filters_button")}
          </button>
        </div>

        <div className={`filters-bar ${filtersOpen ? "open" : ""}`}>
          <div className="filters-mobile-head">
            <span>{t("filters_button")}</span>
            <button type="button" onClick={() => setFiltersOpen(false)} aria-label={t("nav_close_menu")}>
              <X size={18} />
            </button>
          </div>
          <div className="filter-group">
            <label className="filter-label">{t("filter_search_label")}</label>
            <input
              className="filter-input"
              placeholder={t("filter_search_placeholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">{t("filter_type")}</label>
            <select className="filter-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">{t("filter_all_types")}</option>
              <option value="apartment">{t("type_apartment")}</option>
              <option value="house">{t("type_house")}</option>
              <option value="villa">{t("type_villa")}</option>
              <option value="land">{t("type_land")}</option>
            </select>
          </div>
          {categories.length > 0 && (
            <div className="filter-group">
              <label className="filter-label">{t("filter_category")}</label>
              <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">{t("filter_all_categories")}</option>
                {visibleCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="filter-group filter-group-price">
            <label className="filter-label">{t("filter_price_range")}</label>
            <div className="price-range-values">
              <span>{formatPrice(minPrice)}</span>
              <span>{maxPrice >= PRICE_MAX ? t("filter_max") : formatPrice(maxPrice)}</span>
            </div>
            <div className="price-range-slider-wrap">
              <div className="price-range-track" />
              <div
                className="price-range-track-active"
                style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={minPrice}
                onChange={(e) => handleMinPriceChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_price_range")}
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={maxPrice}
                onChange={(e) => handleMaxPriceChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_price_range")}
              />
            </div>
          </div>
          <div className="filter-group">
            <label className="filter-label">{t("filter_sort")}</label>
            <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="price-asc">{t("filter_price_asc")}</option>
              <option value="price-desc">{t("filter_price_desc")}</option>
              <option value="newest">{t("filter_newest")}</option>
              <option value="largest">{t("filter_largest")}</option>
              <option value="most-viewed">{t("filter_most_viewed")}</option>
            </select>
          </div>
          <button
            type="button"
            className="filter-reset"
            onClick={resetFilters}
          >
            {t("filter_reset")}
          </button>
        </div>
        {filtersOpen && <button type="button" className="filters-backdrop" onClick={() => setFiltersOpen(false)} aria-label={t("nav_close_menu")} />}

        {activeFilters.length > 0 && (
          <div className="active-filter-chips" aria-label={t("filter_reset")}>
            {activeFilters.map((filter) => (
              <button key={filter.key} type="button" className="active-filter-chip" onClick={filter.clear}>
                {filter.label} <span aria-hidden>×</span>
              </button>
            ))}
          </div>
        )}

        {/* LISTINGS GRID */}
        {isLoading ? (
          <div className="prop-grid">
            {[...Array(6)].map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          viewMode === "map" ? (
            <div className="map-browse-layout">
              <div className="map-panel" aria-label={t("view_map")}>
                <div className="map-panel-inner">
                  <Map size={28} />
                  <p>{t("map_browse_title")}</p>
                  <span>{t("map_browse_hint")}</span>
                </div>
                {filtered.slice(0, 6).map((property, i) => (
                  <button
                    key={property.id}
                    type="button"
                    className="map-pin"
                    style={{ left: `${18 + (i * 13) % 64}%`, top: `${24 + (i * 17) % 52}%` }}
                    aria-label={property.title}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="map-results-list">
                {filtered.slice(0, 4).map((p, i) => (
                  <PropertyCard key={p.id} property={p} index={i} />
                ))}
              </div>
            </div>
          ) : (
            <div className="prop-grid">
              {filtered.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          )
        ) : (
          <div className="empty-state">
            <p className="empty-state-title">{t("no_results")}</p>
            <p className="empty-state-sub">{t("no_results_hint")}</p>
            <p className="empty-state-lead">{t("no_results_lead")}</p>
            <button type="button" className="empty-state-reset" onClick={resetFilters}>
              {t("no_results_reset")}
            </button>
          </div>
        )}
      </section>
    </HavenShell>
  );
};

export default Properties;
