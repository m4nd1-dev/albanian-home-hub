import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, BedDouble, Bath, Maximize, Eye, Tag, Building2, Send } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { formatPrice, getDiscountPercent } from "@/data/properties";
import { useProperty } from "@/hooks/use-properties";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { AMENITY_KEYS } from "@/i18n/translations";

const PropertyDetail = () => {
  const { id } = useParams();
  const { data: property, isLoading } = useProperty(id || "");
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const { t } = useLanguage();

  // Increment view count once per visit
  const tracked = useRef(false);
  useEffect(() => {
    if (id && !tracked.current) {
      tracked.current = true;
      supabase.rpc("increment_property_views", { _property_id: id });
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-64 bg-muted rounded-xl max-w-2xl mx-auto" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground mb-4">{t("property_not_found")}</h1>
        <Link to="/properties" className="text-accent hover:underline text-sm">← {t("back_to_properties")}</Link>
      </div>
    );
  }

  const discount = getDiscountPercent(property.priceOriginal, property.priceDiscounted);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t("toast_message_sent"));
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <Link to="/properties" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> {t("back_to_properties")}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            key={selectedPhoto}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-[16/10] rounded-xl overflow-hidden"
          >
            <img src={property.photos[selectedPhoto]} alt={property.title} className="w-full h-full object-cover" />
          </motion.div>

          {property.photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {property.photos.map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedPhoto(i)}
                  className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedPhoto === i ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
              <MapPin className="w-4 h-4" /> {property.location}
              <span className="ml-auto flex items-center gap-1 text-xs"><Eye className="w-3.5 h-3.5" /> {property.viewsCount} {t("views_label")}</span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4">{property.title}</h1>

            <div className="flex flex-wrap gap-4 text-sm text-foreground mb-6">
              <span className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg"><Building2 className="w-4 h-4 text-accent" /> {property.type === "apartment" ? t("type_apartment") : t("type_home")}</span>
              <span className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg"><BedDouble className="w-4 h-4 text-accent" /> {property.rooms} {t("rooms_label")}</span>
              <span className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg"><Bath className="w-4 h-4 text-accent" /> {property.bathrooms} {t("bathrooms_label")}</span>
              <span className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg"><Maximize className="w-4 h-4 text-accent" /> {property.squareMeters} m²</span>
              {property.floor && (
                <span className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg">{t("floor_label")} {property.floor}/{property.totalFloors}</span>
              )}
            </div>

            <p className="text-foreground/80 leading-relaxed mb-6">{property.description}</p>

            <h3 className="font-display text-lg font-semibold text-foreground mb-3">{t("amenities_title")}</h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {property.amenities.map((a) => {
                const key = AMENITY_KEYS[a];
                return (
                  <span key={a} className="text-xs bg-accent/10 text-accent font-medium px-3 py-1.5 rounded-full">
                    {key ? t(key) : a}
                  </span>
                );
              })}
            </div>

            {/* Virtual Tour Embed */}
            {property.virtualTourUrl && (
              <>
                <h3 className="font-display text-lg font-semibold text-foreground mb-3">{t("virtual_tour_title")}</h3>
                <div className="rounded-xl overflow-hidden border border-border mb-6">
                  <iframe
                    title="Virtual Tour"
                    width="100%"
                    height="400"
                    style={{ border: 0 }}
                    loading="lazy"
                    src={property.virtualTourUrl}
                    allowFullScreen
                  />
                </div>
              </>
            )}

            {/* Google Maps Embed */}
            <h3 className="font-display text-lg font-semibold text-foreground mb-3">{t("map_title")}</h3>
            <div className="rounded-xl overflow-hidden border border-border mb-6">
              {property.googleMapsUrl ? (
                property.googleMapsUrl.includes("/embed") || property.googleMapsUrl.includes("output=embed") ? (
                  <iframe
                    title="Property Location"
                    width="100%"
                    height="300"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={property.googleMapsUrl}
                    allowFullScreen
                  />
                ) : (
                  <a
                    href={property.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-8 text-accent hover:text-accent/80 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    {t("map_title")} — Google Maps
                  </a>
                )
              ) : (
                <iframe
                  title="Property Location"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(property.address || property.location)}&output=embed`}
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 sticky top-20">
            <div className="mb-6">
              {property.priceDiscounted ? (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-muted-foreground line-through">{formatPrice(property.priceOriginal)}</span>
                    {discount > 0 && (
                      <span className="text-xs font-semibold bg-discount text-destructive-foreground px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Tag className="w-3 h-3" /> -{discount}%
                      </span>
                    )}
                  </div>
                  <div className="font-display text-3xl font-bold text-accent">{formatPrice(property.priceDiscounted)}</div>
                </>
              ) : (
                <div className="font-display text-3xl font-bold text-foreground">{formatPrice(property.priceOriginal)}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">{Math.round((property.priceDiscounted || property.priceOriginal) / property.squareMeters)} €/m²</p>
            </div>

            <h3 className="font-display text-lg font-semibold text-foreground mb-4">{t("inquiry_title")}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required type="text" placeholder={t("form_name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent" />
              <input required type="email" placeholder={t("form_email")} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent" />
              <input type="tel" placeholder={t("form_phone")} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent" />
              <textarea required rows={3} placeholder={t("form_message")} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent resize-none" />
              <button type="submit" className="w-full h-11 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> {t("form_send")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
