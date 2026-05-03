import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useFeaturedProperties, useActiveProperties } from "@/hooks/use-properties";
import {
  formatPrice,
  formatCountForCard,
  formatSquareMetersForCard,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { getOptimizedImageUrl } from "@/lib/images";
import { SeoTags } from "@/lib/seo";

const SWATCHES = ["swatch-1", "swatch-2", "swatch-3"];

const Index = () => {
  const navigate = useNavigate();
  const { t, locale } = useLanguage();
  useScrollReveal(".haven-home");
  const marqueeItems = [
    t("index_marquee_1"),
    t("index_marquee_2"),
    t("index_marquee_3"),
    t("index_marquee_4"),
    t("index_marquee_5"),
    t("index_marquee_6"),
    t("index_marquee_7"),
  ];
  /** Repeat labels so one track is typically wider than the viewport (avoids empty bar on ultrawide). */
  const marqueeStrip = [...marqueeItems, ...marqueeItems, ...marqueeItems];
  const marqueeRailRef = useRef<HTMLDivElement>(null);
  const marqueeTrackMeasureRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rail = marqueeRailRef.current;
    const track = marqueeTrackMeasureRef.current;
    if (!rail || !track) return;

    const syncShift = () => {
      const w = track.getBoundingClientRect().width;
      rail.style.setProperty("--marquee-shift", `${-w}px`);
    };

    syncShift();
    const ro = new ResizeObserver(syncShift);
    ro.observe(track);
    window.addEventListener("resize", syncShift);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncShift);
    };
  }, [locale]);

  const { data: featured = [] } = useFeaturedProperties();
  const { data: allActive = [] } = useActiveProperties();
  const listings = featured.length > 0 ? featured.slice(0, 6) : allActive.slice(0, 3);
  const [heroOverrideId, setHeroOverrideId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadHeroOverride = async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "site")
        .maybeSingle();

      if (!mounted) return;
      const value = data?.value as { hero_property_id?: string } | undefined;
      setHeroOverrideId(value?.hero_property_id || null);
    };
    loadHeroOverride();
    return () => {
      mounted = false;
    };
  }, []);

  const heroFeatured =
    (heroOverrideId ? allActive.find((property) => property.id === heroOverrideId) : null) || listings[0];

  const [heroSearch, setHeroSearch] = useState("");
  const [heroType, setHeroType] = useState("");
  const [heroMaxPrice, setHeroMaxPrice] = useState("");

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set("q", heroSearch.trim());
    if (heroType) params.set("type", heroType);
    if (heroMaxPrice) params.set("maxPrice", heroMaxPrice);
    trackEvent("Search", {
      source: "home_hero",
      query: heroSearch.trim(),
      type: heroType || "all",
      maxPrice: heroMaxPrice || "none",
    });
    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <HavenShell activeNav="home">
      <SeoTags title={t("meta_index_title")} description={t("meta_index_description")} locale={locale} />
      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <div className="eyebrow">{t("index_hero_eyebrow")}</div>
          <h1 className="hero-title">
            {t("index_hero_line_1")}
            <br />
            <em>{t("index_hero_line_2")}</em>
            <br />
            {t("index_hero_line_3")}
          </h1>
          <p className="hero-sub">
            {t("index_hero_subtitle")}
          </p>
          <form className="search-bar" onSubmit={handleHeroSearch}>
            <input
              className="search-input"
              type="text"
              placeholder={t("hero_search_placeholder")}
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
            />
            <div className="sdiv" />
            <select className="search-select" value={heroType} onChange={(e) => setHeroType(e.target.value)}>
              <option value="">{t("filter_all_types")}</option>
              <option value="apartment">{t("type_apartment")}</option>
              <option value="house">{t("type_house")}</option>
              <option value="villa">{t("type_villa")}</option>
              <option value="land">{t("type_land")}</option>
            </select>
            <div className="sdiv" />
            <select className="search-select" value={heroMaxPrice} onChange={(e) => setHeroMaxPrice(e.target.value)}>
              <option value="">{t("index_hero_any_price")}</option>
              <option value="50000">{t("index_hero_under_50k")}</option>
              <option value="100000">{t("index_hero_under_100k")}</option>
              <option value="200000">{t("index_hero_under_200k")}</option>
              <option value="500000">{t("index_hero_under_500k")}</option>
            </select>
            <button type="submit" className="search-btn">
              ⌕
            </button>
          </form>
          <div className="hero-stats">
            <div>
              <span className="stat-num">{allActive.length || "—"}</span>
              <span className="stat-label">{t("index_stats_active_listings")}</span>
            </div>
            <div>
              <span className="stat-num">98%</span>
              <span className="stat-label">{t("index_stats_client_satisfaction")}</span>
            </div>
            <div>
              <span className="stat-num">$2.4B</span>
              <span className="stat-label">{t("index_stats_properties_sold")}</span>
            </div>
          </div>
        </div>
        <div className="hero-right">
          {heroFeatured?.photos?.[0] && (
            <button
              type="button"
              onClick={() => navigate(`/property/${heroFeatured.id}`)}
              className="hero-featured-image-btn"
              aria-label={`${t("index_featured_label")}: ${heroFeatured.title}`}
            >
              <img
                src={getOptimizedImageUrl(heroFeatured.photos[0], { width: 1200, height: 900, quality: 82 })}
                alt={heroFeatured.title}
                className="hero-featured-image"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                width="1200"
                height="900"
              />
            </button>
          )}
          <div className={`hero-illustration ${heroFeatured?.photos?.[0] ? "hero-illustration-hidden" : ""}`}>
            <svg className="house-svg" viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="40" y="150" width="320" height="160" fill="white" />
              <polygon points="30,160 200,40 370,160" fill="white" />
              <rect x="160" y="220" width="80" height="90" fill="#1a1710" />
              <rect x="60" y="180" width="60" height="50" fill="#1a1710" opacity=".6" />
              <rect x="280" y="180" width="60" height="50" fill="#1a1710" opacity=".6" />
              <rect x="60" y="246" width="60" height="64" fill="#1a1710" opacity=".4" />
              <rect x="280" y="246" width="60" height="64" fill="#1a1710" opacity=".4" />
            </svg>
          </div>
          {heroFeatured && (
            <button
              type="button"
              className="hero-card"
              onClick={() => navigate(`/property/${heroFeatured.id}`)}
              aria-label={`${t("index_featured_label")}: ${heroFeatured.title}`}
            >
              <div className="hc-label">{t("index_featured_label")}</div>
              <div className="hc-name">{heroFeatured.title}</div>
              <div className="hc-price">
                <strong>{formatPrice(heroFeatured.priceDiscounted || heroFeatured.priceOriginal)}</strong>
                {" · "}{heroFeatured.rooms} bed · {heroFeatured.bathrooms} bath
              </div>
            </button>
          )}
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee-wrap">
        <div className="marquee-rail" ref={marqueeRailRef}>
          <div className="marquee-track" ref={marqueeTrackMeasureRef}>
            {marqueeStrip.map((item, i) => (
              <span key={`a-${i}`} className="marquee-item">
                {item}
              </span>
            ))}
          </div>
          <div className="marquee-track" aria-hidden="true">
            {marqueeStrip.map((item, i) => (
              <span key={`b-${i}`} className="marquee-item">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURED LISTINGS */}
      <section className="section haven-reveal">
        <div className="section-hdr">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              {t("index_eyebrow_selection")}
            </div>
            <h2 className="section-title">
              Featured
              <br />
              <em>Properties</em>
            </h2>
          </div>
          <button className="see-all" type="button" onClick={() => navigate("/properties")}>
            {t("index_view_all_listings")}
          </button>
        </div>

        <div className="prop-grid">
          {listings.length === 0
            ? [0, 1, 2].map((i) => (
                <div key={i} className="prop-card">
                  <div className="prop-img">
                    <div className={`prop-thumb ${SWATCHES[i]}`} />
                  </div>
                  <div className="prop-name" style={{ color: "var(--sand)" }}>{t("loading_label")}</div>
                  <div className="prop-loc">&nbsp;</div>
                </div>
              ))
            : listings.map((p, i) => (
                <article
                  key={p.id}
                  className="prop-card"
                  onClick={() => navigate(`/property/${p.id}`)}
                >
                  <div className="prop-img">
                    {p.photos[0] ? (
                      <img
                        className="prop-thumb"
                        src={getOptimizedImageUrl(p.photos[0], { width: 720, height: 540, quality: 80 })}
                        alt={p.title}
                        style={{ objectFit: "cover" }}
                        loading={i === 0 ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={i === 0 ? "high" : "auto"}
                        width="720"
                        height="540"
                      />
                    ) : (
                      <div className={`prop-thumb ${SWATCHES[i % SWATCHES.length]}`} />
                    )}
                    {p.isFeatured && <div className="prop-badge">{t("index_featured_label")}</div>}
                  </div>
                  <div className="prop-name">{p.title}</div>
                  <div className="prop-loc">📍 {p.location}</div>
                  <div className="prop-details">
                    <span className="prop-detail">
                      🛏 {formatCountForCard(p.rooms, PROPERTY_FIELD_LIMITS.rooms.max)} {t("listing_card_beds")}
                    </span>
                    <span className="prop-detail">
                      🛁 {formatCountForCard(p.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)}{" "}
                      {t("listing_card_baths")}
                    </span>
                    <span className="prop-detail">📐 {formatSquareMetersForCard(p.squareMeters)}</span>
                    <span className="prop-price">{formatPrice(p.priceDiscounted || p.priceOriginal)}</span>
                  </div>
                </article>
              ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section haven-reveal">
        <div className="eyebrow" style={{ marginBottom: 14 }}>
          {t("index_eyebrow_process")}
        </div>
        <h2 className="section-title">
          {t("index_process_heading_line_1")}
          <br />
          <em>{t("index_process_heading_line_2")}</em>
        </h2>
        <div className="steps">
          <div className="step">
            <div className="step-num">01</div>
            <div className="step-title">{t("index_process_step_1_title")}</div>
            <p className="step-desc">
              {t("index_process_step_1_desc")}
            </p>
          </div>
          <div className="step">
            <div className="step-num">02</div>
            <div className="step-title">{t("index_process_step_2_title")}</div>
            <p className="step-desc">
              {t("index_process_step_2_desc")}
            </p>
          </div>
          <div className="step">
            <div className="step-num">03</div>
            <div className="step-title">{t("index_process_step_3_title")}</div>
            <p className="step-desc">
              {t("index_process_step_3_desc")}
            </p>
          </div>
          <div className="step">
            <div className="step-num">04</div>
            <div className="step-title">{t("index_process_step_4_title")}</div>
            <p className="step-desc">
              {t("index_process_step_4_desc")}
            </p>
          </div>
        </div>
      </section>
    </HavenShell>
  );
};

export default Index;
