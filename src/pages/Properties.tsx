import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useActiveProperties } from "@/hooks/use-properties";
import { useCategories } from "@/hooks/use-categories";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { getOptimizedImageUrl } from "@/lib/images";
import { SeoTags } from "@/lib/seo";
import {
  PropertyDisplay,
  formatPrice,
  formatCountForCard,
  formatSquareMetersForCard,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const LISTING_SWATCHES = ["swatch-1", "swatch-2", "swatch-3"];

const PRICE_MIN = 0;
const PRICE_MAX = 500000;
const PRICE_STEP = 0;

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
  const { t, locale } = useLanguage();
  const navigate = useNavigate();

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

  useEffect(() => {
    if (!search.trim()) return;
    const handle = window.setTimeout(() => {
      trackEvent("Search", { query: search.trim(), results: filtered.length });
    }, 700);
    return () => window.clearTimeout(handle);
  }, [search, filtered.length]);

  useEffect(() => {
    const usingFilters =
      type !== "all" || category !== "all" || minPrice !== PRICE_MIN || maxPrice !== PRICE_MAX || sort !== "price-asc";
    if (!usingFilters) return;
    trackEvent("Filter Used", {
      type,
      category,
      minPrice,
      maxPrice: maxPrice >= PRICE_MAX ? "max" : maxPrice,
      sort,
      results: filtered.length,
    });
  }, [type, category, minPrice, maxPrice, sort, filtered.length]);

  useEffect(() => {
    if (category === "all") return;
    const stillVisible = visibleCategories.some((cat) => cat.id === category);
    if (!stillVisible) setCategory("all");
  }, [category, visibleCategories]);

  return (
    <HavenShell activeNav="listings">
      <SeoTags
        title={t("meta_properties_title")}
        description={t("meta_properties_description")}
        path="/properties"
        locale={locale}
      />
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

        <div className="filters-bar">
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
            </select>
          </div>
          <button
            type="button"
            className="filter-reset"
            onClick={() => {
              setSearch("");
              setType("all");
              setCategory("all");
              setSort("price-asc");
              setMinPrice(PRICE_MIN);
              setMaxPrice(PRICE_MAX);
            }}
          >
            ✕ {t("filter_reset")}
          </button>
        </div>

        {/* LISTINGS GRID */}
        {isLoading ? (
          <div className="prop-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="list-card">
                <div className="list-card-img">
                  <div className="prop-thumb swatch-1" />
                </div>
                <div className="list-card-name">{t("loading_label")}</div>
                <div className="list-card-location">&nbsp;</div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="prop-grid">
            {filtered.map((p, i) => (
              <article key={p.id} className="list-card" onClick={() => navigate(`/property/${p.id}`)}>
                <div className="list-card-img">
                  {p.photos[0] ? (
                    <img
                      src={getOptimizedImageUrl(p.photos[0], { width: 720, height: 540, quality: 80 })}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      width={720}
                      height={540}
                    />
                  ) : (
                    <div className={`prop-thumb ${LISTING_SWATCHES[i % LISTING_SWATCHES.length]}`} />
                  )}
                </div>
                <div className="list-card-name">{p.title}</div>
                <div className="list-card-location">📍 {p.location}</div>
                <div className="prop-details">
                  <span className="prop-detail">
                    🛏 {formatCountForCard(p.rooms, PROPERTY_FIELD_LIMITS.rooms.max)} {t("listing_card_beds")}
                  </span>
                  <span className="prop-detail">
                    🛁 {formatCountForCard(p.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)}{" "}
                    {t("listing_card_baths")}
                  </span>
                  <span className="prop-detail">📐 {formatSquareMetersForCard(p.squareMeters)}</span>
                  <span className="list-card-price">
                    {formatPrice(p.priceDiscounted || p.priceOriginal)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="empty-state-title">{t("no_results")}</p>
            <p className="empty-state-sub">{t("no_results_hint")}</p>
          </div>
        )}
      </section>
    </HavenShell>
  );
};

export default Properties;
