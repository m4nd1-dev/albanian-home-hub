import { Link } from "react-router-dom";
import { MapPin, BedDouble, Bath, Maximize, Tag } from "lucide-react";
import { motion } from "framer-motion";
import {
  PropertyDisplay,
  formatPrice,
  getDiscountPercent,
  formatCountForCard,
  formatSquareMetersForCard,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
import { getOptimizedImageUrl } from "@/lib/images";
import { useLanguage } from "@/contexts/LanguageContext";

interface PropertyCardProps {
  property: PropertyDisplay;
  index?: number;
}

const PropertyCard = ({ property, index = 0 }: PropertyCardProps) => {
  const discount = getDiscountPercent(property.priceOriginal, property.priceDiscounted);
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link to={`/property/${property.id}`} className="group block">
        <div className="bg-card rounded-xl overflow-hidden border border-border shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-300">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={getOptimizedImageUrl(property.photos[0], { width: 720, height: 540 })}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
              width="720"
              height="540"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary text-primary-foreground capitalize">
                {property.type === "apartment" ? t("type_apartment") : t("type_home")}
              </span>
              {discount > 0 && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-discount text-destructive-foreground flex items-center gap-1">
                  <Tag className="w-3 h-3" /> -{discount}%
                </span>
              )}
            </div>
            {property.status === "sold" && (
              <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-card uppercase tracking-widest">{t("sold_label")}</span>
              </div>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {property.location}
            </div>
            <h3 className="font-display text-base font-semibold text-foreground line-clamp-1 mb-2 group-hover:text-accent transition-colors">
              {property.title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3 min-w-0">
              <span className="flex items-center gap-1 shrink-0">
                <BedDouble className="w-3.5 h-3.5" />{" "}
                {formatCountForCard(property.rooms, PROPERTY_FIELD_LIMITS.rooms.max)}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                <Bath className="w-3.5 h-3.5" />{" "}
                {formatCountForCard(property.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)}
              </span>
              <span className="flex items-center gap-1 min-w-0">
                <Maximize className="w-3.5 h-3.5 shrink-0" />{" "}
                <span className="truncate">{formatSquareMetersForCard(property.squareMeters)}</span>
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              {property.priceDiscounted ? (
                <>
                  <span className="font-display text-lg font-bold text-accent">{formatPrice(property.priceDiscounted)}</span>
                  <span className="text-sm text-muted-foreground line-through">{formatPrice(property.priceOriginal)}</span>
                </>
              ) : (
                <span className="font-display text-lg font-bold text-foreground">{formatPrice(property.priceOriginal)}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;
