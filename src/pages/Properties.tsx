import { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useActiveProperties } from "@/hooks/use-properties";
import { useCategories } from "@/hooks/use-categories";
import { useLanguage } from "@/contexts/LanguageContext";
import { PropertyDisplay, formatPrice } from "@/data/properties";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const PRICE_MIN = 0;
const PRICE_MAX = 500000;
const PRICE_STEP = 5000;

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
  const { t } = useLanguage();
  const navigate = useNavigate();

  const { data: properties = [], isLoading } = useActiveProperties();
  useScrollReveal(".haven-home");

  const { data: categories = [] } = useCategories();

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
    if (type !== "all") list = list.filter((p) => p.type === type);
    if (category !== "all") {
      const parentCat = categories.find((c) => c.id === category);
      if (parentCat && !parentCat.parent_id) {
        const childIds = categories.filter((c) => c.parent_id === category).map((c) => c.id);
        list = list.filter((p) => p.categoryId === category || (p.categoryId && childIds.includes(p.categoryId)));
      } else {
        list = list.filter((p) => p.categoryId === category);
      }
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
  }, [properties, search, type, sort, minPrice, maxPrice, category, categories]);

  const minPercent = ((minPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const maxPercent = ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const handleMinPriceChange = (value: number) => {
    setMinPrice(Math.min(value, maxPrice - PRICE_STEP));
  };

  const handleMaxPriceChange = (value: number) => {
    setMaxPrice(Math.max(value, minPrice + PRICE_STEP));
  };

  return (
    <HavenShell activeNav="listings">
      <Helmet>
        <title>Properties | Apro</title>
        <meta name="description" content="Browse all property listings across Albania — apartments, villas, and homes for sale in Tirana, Durrës, Vlorë, and more." />
        <meta property="og:title" content="Properties | Apro" />
        <meta property="og:description" content="Browse all property listings across Albania." />
      </Helmet>
      {/* LISTINGS HEADER + FILTERS */}
      <section className="section listings-main haven-reveal">
        <header className="section-hdr">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              Browse
            </div>
            <h1 className="section-title">
              All <em>Listings</em>
            </h1>
          </div>
          <p className="results-count">
            {filtered.length} {t("properties_count")}
          </p>
        </header>

        <div className="filters-bar">
          <div className="filter-group">
            <label className="filter-label">Search</label>
            <input
              className="filter-input"
              placeholder="Search by location or name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">Type</label>
            <select className="filter-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="apartment">Apartment</option>
              <option value="home">House</option>
              <option value="villa">Villa</option>
            </select>
          </div>
          {categories.length > 0 && (
            <div className="filter-group">
              <label className="filter-label">{t("filter_category")}</label>
              <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">{t("filter_all_categories")}</option>
                {categories.filter((c) => !c.parent_id).map((parent) => (
                  <optgroup key={parent.id} label={parent.name}>
                    <option value={parent.id}>{parent.name}</option>
                    {categories.filter((c) => c.parent_id === parent.id).map((sub) => (
                      <option key={sub.id} value={sub.id}>&nbsp;&nbsp;{sub.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}
          <div className="filter-group filter-group-price">
            <label className="filter-label">Price Range</label>
            <div className="price-range-values">
              <span>{formatPrice(minPrice)}</span>
              <span>{formatPrice(maxPrice)}</span>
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
                aria-label="Minimum price"
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={maxPrice}
                onChange={(e) => handleMaxPriceChange(Number(e.target.value))}
                className="price-range-input"
                aria-label="Maximum price"
              />
            </div>
          </div>
          <div className="filter-group">
            <label className="filter-label">Sort</label>
            <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="price-asc">Price Ascending</option>
              <option value="price-desc">Price Descending</option>
              <option value="newest">Newest</option>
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
            ✕ Reset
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
                <div className="list-card-name">Loading…</div>
                <div className="list-card-location">&nbsp;</div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="prop-grid">
            {filtered.map((p) => (
              <article key={p.id} className="list-card" onClick={() => navigate(`/property/${p.id}`)}>
                <div className="list-card-img">
                  <img src={p.photos[0] || "/placeholder.svg"} alt={p.title} loading="lazy" decoding="async" />
                </div>
                <div className="list-card-name">{p.title}</div>
                <div className="list-card-location">📍 {p.location}</div>
                <div className="prop-details">
                  <span className="prop-detail">🛏 {p.rooms}</span>
                  <span className="prop-detail">🛁 {p.bathrooms}</span>
                  <span className="prop-detail">📐 {p.squareMeters} m²</span>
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
