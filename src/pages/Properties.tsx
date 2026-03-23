import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useActiveProperties } from "@/hooks/use-properties";
import { useLanguage } from "@/contexts/LanguageContext";
import { PropertyDisplay, formatPrice } from "@/data/properties";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const Properties = () => {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("price-asc");
  const [maxPrice, setMaxPrice] = useState(500000);
  const { t } = useLanguage();
   const navigate = useNavigate();

  const { data: properties = [], isLoading } = useActiveProperties();
  useScrollReveal(".haven-home");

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
    if (maxPrice < 500000) list = list.filter((p) => (p.priceDiscounted || p.priceOriginal) <= maxPrice);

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
  }, [properties, search, type, sort, maxPrice]);

  return (
    <HavenShell activeNav="listings">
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
          <div className="filter-group">
            <label className="filter-label">Max Price</label>
            <select
              className="filter-select"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            >
              <option value={500000}>Any Price</option>
              <option value={50000}>€50,000</option>
              <option value={100000}>€100,000</option>
              <option value={200000}>€200,000</option>
              <option value={500000}>€500,000+</option>
            </select>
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
              setSort("price-asc");
              setMaxPrice(500000);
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
                  <img src={p.photos[0] || "/placeholder.svg"} alt={p.title} />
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
