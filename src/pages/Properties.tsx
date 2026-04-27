import { useState, useMemo, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useActiveProperties } from "@/hooks/use-properties";
import { useCategories } from "@/hooks/use-categories";
import { useLanguage } from "@/contexts/LanguageContext";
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
const PRICE_STEP = 1;
const AREA_MIN = 0;
const AREA_MAX = 1000;
const asRangeInputValue = (value: number) => String(value);
const clampNumber = (value: unknown, min: number, max: number) => {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? Math.min(Math.max(numeric, min), max) : min;
};

const Properties = () => {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [type, setType] = useState(params.get("type") || "all");
  const [sort, setSort] = useState("price-asc");
  const [minPrice, setMinPrice] = useState(
    params.get("minPrice") ? clampNumber(params.get("minPrice"), PRICE_MIN, PRICE_MAX) : PRICE_MIN
  );
  const [maxPrice, setMaxPrice] = useState(
    params.get("maxPrice") ? clampNumber(params.get("maxPrice"), PRICE_MIN, PRICE_MAX) : PRICE_MAX
  );
  const [category, setCategory] = useState("all");
  const [rooms, setRooms] = useState(params.get("rooms") || "all");
  const [bathrooms, setBathrooms] = useState(params.get("bathrooms") || "all");
  const [location, setLocation] = useState(params.get("location") || "all");
  const [minArea, setMinArea] = useState(params.get("minArea") ? clampNumber(params.get("minArea"), AREA_MIN, AREA_MAX) : AREA_MIN);
  const [maxArea, setMaxArea] = useState(params.get("maxArea") ? clampNumber(params.get("maxArea"), AREA_MIN, AREA_MAX) : AREA_MAX);
  const { t } = useLanguage();
  const navigate = useNavigate();

  const { data: properties = [], isLoading } = useActiveProperties();
  useScrollReveal(".haven-home");

  const { data: categories = [] } = useCategories();
  const normalizedType = type === "all" ? "all" : type === "home" ? "house" : type;
  const visibleCategories = normalizedType === "all"
    ? categories
    : categories.filter((category) => category.type === normalizedType);
  const locations = useMemo(
    () => Array.from(new Set(properties.map((property) => property.location).filter(Boolean))).sort(),
    [properties]
  );
  const safeMinPrice = clampNumber(minPrice, PRICE_MIN, PRICE_MAX);
  const safeMaxPrice = Math.max(clampNumber(maxPrice, PRICE_MIN, PRICE_MAX), safeMinPrice + PRICE_STEP);
  const safeMinArea = clampNumber(minArea, AREA_MIN, AREA_MAX);
  const safeMaxArea = Math.max(clampNumber(maxArea, AREA_MIN, AREA_MAX), safeMinArea + 1);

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
    if (rooms !== "all") {
      const minRooms = Number(rooms);
      list = list.filter((p) => p.rooms >= minRooms);
    }
    if (bathrooms !== "all") {
      const minBathrooms = Number(bathrooms);
      list = list.filter((p) => p.bathrooms >= minBathrooms);
    }
    if (location !== "all") {
      list = list.filter((p) => p.location === location);
    }
    list = list.filter((p) => {
      const price = p.priceDiscounted || p.priceOriginal;
      return price >= safeMinPrice && price <= safeMaxPrice;
    });
    list = list.filter((p) => p.squareMeters >= safeMinArea && p.squareMeters <= safeMaxArea);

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
  }, [properties, search, type, sort, safeMinPrice, safeMaxPrice, category, rooms, bathrooms, location, safeMinArea, safeMaxArea]);

  const minPercent = ((safeMinPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const maxPercent = ((safeMaxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const minAreaPercent = ((safeMinArea - AREA_MIN) / (AREA_MAX - AREA_MIN)) * 100;
  const maxAreaPercent = ((safeMaxArea - AREA_MIN) / (AREA_MAX - AREA_MIN)) * 100;

  const handleMinPriceChange = (value: number) => {
    setMinPrice(Math.min(value, safeMaxPrice - PRICE_STEP));
  };

  const handleMaxPriceChange = (value: number) => {
    setMaxPrice(Math.max(value, safeMinPrice + PRICE_STEP));
  };

  const handleMinAreaChange = (value: number) => {
    setMinArea(Math.min(value, safeMaxArea - 1));
  };

  const handleMaxAreaChange = (value: number) => {
    setMaxArea(Math.max(value, safeMinArea + 1));
  };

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
          <div className="filter-group">
            <label className="filter-label">{t("filter_location")}</label>
            <select className="filter-select" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="all">{t("filter_all_locations")}</option>
              {locations.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">{t("filter_rooms")}</label>
            <select className="filter-select" value={rooms} onChange={(e) => setRooms(e.target.value)}>
              <option value="all">{t("filter_no_limit")}</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={String(value)}>{value}+</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">{t("filter_bathrooms")}</label>
            <select className="filter-select" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)}>
              <option value="all">{t("filter_no_limit")}</option>
              {[1, 2, 3, 4].map((value) => (
                <option key={value} value={String(value)}>{value}+</option>
              ))}
            </select>
          </div>
          <div className="filter-group filter-group-price">
            <label className="filter-label">{t("filter_price_range")}</label>
            <div className="price-range-values">
              <span>{formatPrice(safeMinPrice)}</span>
              <span>{safeMaxPrice >= PRICE_MAX ? t("filter_max") : formatPrice(safeMaxPrice)}</span>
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
                value={safeMinPrice}
                onChange={(e) => handleMinPriceChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_price_range")}
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={safeMaxPrice}
                onChange={(e) => handleMaxPriceChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_price_range")}
              />
            </div>
          </div>
          <div className="filter-group filter-group-price">
            <label className="filter-label">{t("filter_area_range")}</label>
            <div className="price-range-values">
              <span>{safeMinArea} m²</span>
              <span>{safeMaxArea >= AREA_MAX ? t("filter_max") : `${safeMaxArea} m²`}</span>
            </div>
            <div className="price-range-slider-wrap">
              <div className="price-range-track" />
              <div
                className="price-range-track-active"
                style={{ left: `${minAreaPercent}%`, right: `${100 - maxAreaPercent}%` }}
              />
              <input
                type="range"
                min={AREA_MIN}
                max={AREA_MAX}
                step={1}
                value={safeMinArea}
                onChange={(e) => handleMinAreaChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_area_range")}
              />
              <input
                type="range"
                min={AREA_MIN}
                max={AREA_MAX}
                step={1}
                value={safeMaxArea}
                onChange={(e) => handleMaxAreaChange(Number(e.target.value))}
                className="price-range-input"
                aria-label={t("filter_area_range")}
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
            onClick={() => {
              setSearch("");
              setType("all");
              setCategory("all");
              setRooms("all");
              setBathrooms("all");
              setLocation("all");
              setSort("price-asc");
              setMinPrice(PRICE_MIN);
              setMaxPrice(PRICE_MAX);
              setMinArea(AREA_MIN);
              setMaxArea(AREA_MAX);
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
                    <img src={p.photos[0]} alt={p.title} loading="lazy" decoding="async" />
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
