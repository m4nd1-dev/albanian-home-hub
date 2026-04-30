import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, MapPin, BedDouble, Bath, Maximize, Eye, Tag, Building2, Send, Phone, Mail } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { formatPrice, formatPricePerSquareMeter, getDiscountPercent, formatSquareMeters } from "@/data/properties";
import { useProperty } from "@/hooks/use-properties";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { AMENITY_KEYS } from "@/i18n/translations";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { trackEvent } from "@/lib/analytics";

const typeLabelKey: Record<string, string> = {
  apartment: "type_apartment",
  home: "type_home",
  house: "type_house",
  villa: "type_villa",
};

const toGoogleEmbedUrl = (rawUrl?: string | null, fallbackQuery?: string) => {
  const fallback = fallbackQuery?.trim();

  if (!rawUrl?.trim()) {
    return fallback ? `https://www.google.com/maps?q=${encodeURIComponent(fallback)}&output=embed` : null;
  }

  const url = rawUrl.trim();
  if (url.includes("/maps/embed") || url.includes("/embed?pb=") || url.includes("output=embed")) {
    return url;
  }

  try {
    const parsed = new URL(url);
    const placeQuery =
      parsed.searchParams.get("q") ||
      parsed.searchParams.get("query") ||
      parsed.searchParams.get("destination");

    if (placeQuery) {
      return `https://www.google.com/maps?q=${encodeURIComponent(placeQuery)}&output=embed`;
    }

    if (parsed.hostname.includes("google.") && parsed.pathname.includes("/maps")) {
      return `https://www.google.com/maps?q=${encodeURIComponent(url)}&output=embed`;
    }
  } catch {
    // Treat non-URL values as plain query text.
  }

  return `https://www.google.com/maps?q=${encodeURIComponent(url)}&output=embed`;
};

const PropertyDetail = () => {
  const { id } = useParams();
  const { data: property, isLoading } = useProperty(id || "");
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [mapEmbedFailed, setMapEmbedFailed] = useState(false);
  const { t } = useLanguage();
  useScrollReveal(".haven-home");

  const tracked = useRef(false);
  useEffect(() => {
    if (id && !tracked.current) {
      tracked.current = true;
      supabase.rpc("increment_property_views", { _property_id: id });
    }
  }, [id]);

  if (isLoading) {
    return (
      <HavenShell activeNav="listings">
        <section className="section detail-main">
          <div className="detail-back">
            <ArrowLeft className="w-4 h-4" /> {t("back_to_properties")}
          </div>
          <div className="detail-grid">
            {/* Left column */}
            <div>
              <div className="detail-gallery" style={{ background: "var(--sand)" }} />

              <div className="detail-thumbs" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="detail-thumb"
                    style={{
                      background: "var(--sand)",
                      opacity: 1,
                      borderColor: "transparent",
                    }}
                  />
                ))}
              </div>

              <div className="detail-content" style={{ marginTop: 24 }}>
                <div className="detail-meta" aria-hidden>
                  <span className="detail-meta-item">
                    <span
                      style={{
                        width: 140,
                        height: 10,
                        background: "var(--sand)",
                        borderRadius: 2,
                        display: "inline-block",
                      }}
                    />
                  </span>
                  <span className="detail-meta-item">
                    <span
                      style={{
                        width: 110,
                        height: 10,
                        background: "var(--sand)",
                        borderRadius: 2,
                        display: "inline-block",
                      }}
                    />
                  </span>
                </div>

                <div
                  className="section-title"
                  aria-hidden
                  style={{
                    height: 56,
                    width: "70%",
                    background: "var(--sand)",
                    borderRadius: 2,
                    opacity: 0.9,
                    marginBottom: 24,
                  }}
                />

                <div className="detail-desc" style={{ marginBottom: 24 }} aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        height: 12,
                        background: "var(--sand)",
                        borderRadius: 2,
                        marginBottom: 10,
                        opacity: 0.9,
                        width: i === 2 ? "86%" : "100%",
                      }}
                    />
                  ))}
                </div>

                <div className="detail-subtitle" style={{ marginBottom: 18 }} aria-hidden>
                  <div
                    style={{
                      height: 18,
                      width: 180,
                      background: "var(--sand)",
                      borderRadius: 2,
                      opacity: 0.9,
                    }}
                  />
                </div>

                <div className="detail-amenities" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="detail-amenity"
                      style={{ background: "rgba(196, 164, 98, 0.12)", color: "transparent" }}
                    >
                      &nbsp;
                    </span>
                  ))}
                </div>

                <div
                  className="detail-iframe-wrap"
                  style={{
                    height: 300,
                    background: "var(--sand)",
                    border: "1px solid var(--sand)",
                    marginBottom: 0,
                  }}
                  aria-hidden
                />
              </div>
            </div>

            {/* Right column */}
            <div className="detail-sidebar" aria-hidden>
              <div style={{ marginBottom: 24 }}>
                <div className="detail-price-original" style={{ height: 14, background: "var(--sand)", borderRadius: 2, marginBottom: 12 }} />
                <div className="detail-price" style={{ height: 44, background: "var(--sand)", borderRadius: 2, marginBottom: 10 }} />
                <div className="detail-price-per-sqm" style={{ height: 12, background: "var(--sand)", borderRadius: 2 }} />
              </div>

              <div className="detail-inquiry-title" style={{ marginBottom: 16 }}>
                <div style={{ height: 18, width: 210, background: "var(--sand)", borderRadius: 2 }} />
              </div>

              <div className="detail-inquiry">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      height: 40,
                      background: "var(--sand)",
                      border: "1px solid var(--sand)",
                      borderRadius: 2,
                      marginBottom: 12,
                    }}
                  />
                ))}
                <div
                  style={{
                    height: 90,
                    background: "var(--sand)",
                    border: "1px solid var(--sand)",
                    borderRadius: 2,
                    marginBottom: 12,
                  }}
                />
                <div style={{ height: 44, background: "var(--sand)", borderRadius: 2 }} />
              </div>
            </div>
          </div>
        </section>
      </HavenShell>
    );
  }

  if (!property) {
    return (
      <HavenShell activeNav="listings">
        <section className="section detail-main">
          <Link to="/properties" className="detail-back">
            <ArrowLeft className="w-4 h-4" /> {t("back_to_properties")}
          </Link>
          <h1 className="section-title">{t("property_not_found")}</h1>
          <p className="detail-desc" style={{ marginTop: 16 }}>{t("back_to_properties")}</p>
          <Link to="/properties" className="not-found-cta" style={{ marginTop: 24, display: "inline-block" }}>
            {t("property_view_all")}
          </Link>
        </section>
      </HavenShell>
    );
  }

  const discount = getDiscountPercent(property.priceOriginal, property.priceDiscounted);
  const typeKey = typeLabelKey[property.type] || "type_home";
  const heroPhoto = property.photos[selectedPhoto] || property.photos[0] || "/placeholder.svg";
  const mapQuery = property.address || property.location;
  const embeddedMapUrl = toGoogleEmbedUrl(property.googleMapsUrl, mapQuery);
  const fallbackMapLink = property.googleMapsUrl || `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("contact-submit", {
        body: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: form.message,
          source: "property_inquiry",
          propertyId: property.id,
        },
      });
      if (error) throw error;
      trackEvent("Property Inquiry Sent", { property: property.title });
      toast.success(t("toast_message_sent"));
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("inquiry_send_error");
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <HavenShell activeNav="listings">
      <Helmet>
        <title>{property.title} | Apro</title>
        <meta name="description" content={property.description.slice(0, 160)} />
        <meta property="og:title" content={property.title} />
        <meta property="og:description" content={property.description.slice(0, 160)} />
        {property.photos[0] && <meta property="og:image" content={property.photos[0]} />}
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={property.title} />
        {property.photos[0] && <meta name="twitter:image" content={property.photos[0]} />}
      </Helmet>
      <section className="section detail-main">
        <Link to="/properties" className="detail-back">
          <ArrowLeft className="w-4 h-4" /> {t("back_to_properties")}
        </Link>

        <div className="detail-grid">
          <div>
            <motion.div
              key={selectedPhoto}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="detail-gallery"
            >
              <img src={heroPhoto} alt={property.title} decoding="async" fetchpriority="high" />
            </motion.div>

            {property.photos.length > 1 && (
              <div className="detail-thumbs">
                {property.photos.map((photo, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPhoto(i)}
                    className={`detail-thumb ${selectedPhoto === i ? "active" : ""}`}
                  >
                    <img src={photo} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}

            <div className="detail-content">
              <div className="detail-meta">
                <span className="detail-meta-item">
                  <MapPin className="w-4 h-4" /> {property.location}
                </span>
                <span className="detail-meta-item">
                  <Eye className="w-4 h-4" /> {property.viewsCount} {t("views_label")}
                </span>
              </div>
              <h1 className="section-title">{property.title}</h1>
              <div className="detail-meta">
                <span className="detail-meta-item">
                  <Building2 className="w-4 h-4" /> {t(typeKey)}
                </span>
                <span className="detail-meta-item">
                  <BedDouble className="w-4 h-4" /> {property.rooms} {t("rooms_label")}
                </span>
                <span className="detail-meta-item">
                  <Bath className="w-4 h-4" /> {property.bathrooms} {t("bathrooms_label")}
                </span>
                <span className="detail-meta-item">
                  <Maximize className="w-4 h-4" /> {formatSquareMeters(property.squareMeters)} m²
                </span>
                {property.floor != null && property.totalFloors != null && (
                  <span className="detail-meta-item">
                    {t("floor_label")} {property.floor}/{property.totalFloors}
                  </span>
                )}
              </div>

              <p className="detail-desc">{property.description}</p>

              <h3 className="detail-subtitle">{t("amenities_title")}</h3>
              <div className="detail-amenities">
                {property.amenities.map((a) => {
                  const key = AMENITY_KEYS[a];
                  return (
                    <span key={a} className="detail-amenity">
                      {key ? t(key) : a}
                    </span>
                  );
                })}
              </div>

              {property.virtualTourUrl && (
                <>
                  <h3 className="detail-subtitle">{t("virtual_tour_title")}</h3>
                  <div className="detail-iframe-wrap">
                    <iframe
                      title={t("virtual_tour_iframe_title")}
                      width="100%"
                      height="400"
                      loading="lazy"
                      src={property.virtualTourUrl}
                      allowFullScreen
                    />
                  </div>
                </>
              )}

              <h3 className="detail-subtitle">{t("map_title")}</h3>
              <div className="detail-iframe-wrap" style={{ position: "relative", minHeight: 280 }}>
                {embeddedMapUrl && !mapEmbedFailed ? (
                    <iframe
                      title={t("map_iframe_title")}
                      width="100%"
                      height="280"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={embeddedMapUrl}
                      allowFullScreen
                      style={{ filter: "grayscale(20%)" }}
                      onError={() => setMapEmbedFailed(true)}
                    />
                ) : (
                  <a
                    href={fallbackMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      gap: 8, padding: 48, color: "var(--warm-gray)", fontSize: 13,
                      letterSpacing: "0.08em", textTransform: "uppercase" as const,
                      textDecoration: "none", height: 280,
                    }}
                  >
                    <MapPin className="w-5 h-5" style={{ color: "var(--gold)" }} />
                    {t("map_open_google")}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="detail-sidebar">
            <div className="detail-conversion-card">
              {property.priceDiscounted ? (
                <>
                  <div className="detail-price-original">{formatPrice(property.priceOriginal)}</div>
                  {discount > 0 && (
                    <span style={{ fontSize: 11, background: "var(--gold)", color: "var(--white)", padding: "2px 8px", borderRadius: 2, marginLeft: 8 }}>
                      <Tag className="w-3 h-3" style={{ verticalAlign: "middle", marginRight: 4 }} /> -{discount}%
                    </span>
                  )}
                  <div className="detail-price">{formatPrice(property.priceDiscounted)}</div>
                </>
              ) : (
                <div className="detail-price">{formatPrice(property.priceOriginal)}</div>
              )}
              {property.squareMeters > 0 && (
                <p className="detail-price-per-sqm">
                  {formatPricePerSquareMeter(property.priceDiscounted || property.priceOriginal, property.squareMeters)}
                </p>
              )}
              <div className="detail-trust-row">
                <span>{t("detail_verified")}</span>
                {property.virtualTourUrl && <span>{t("detail_virtual_ready")}</span>}
              </div>
              <div className="detail-cta-row">
                <a className="detail-cta-primary" href="#property-inquiry">{t("detail_book_viewing")}</a>
                <a className="detail-cta-secondary" href="tel:+35569XXXXXXX">{t("detail_call_now")}</a>
              </div>
            </div>

            <h3 className="detail-inquiry-title">{t("inquiry_title")}</h3>
            <form id="property-inquiry" onSubmit={handleSubmit} className="detail-inquiry" autoComplete="off">
              <input
                required
                type="text"
                placeholder={t("form_name")}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                autoComplete="name"
              />
              <input
                required
                type="email"
                placeholder={t("form_email")}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
              <input
                type="tel"
                placeholder={t("form_phone")}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                autoComplete="tel"
              />
              <textarea
                required
                rows={3}
                placeholder={t("form_message")}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                autoComplete="off"
              />
              <button type="submit" disabled={sending}>
                <Send className="w-4 h-4" style={{ verticalAlign: "middle", marginRight: 8 }} /> {sending ? "…" : t("form_send")}
              </button>
            </form>
          </div>
        </div>
      </section>
    </HavenShell>
  );
};

export default PropertyDetail;
