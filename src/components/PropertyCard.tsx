import { Link } from "react-router-dom";
import { ArrowUpRight, Bath, BedDouble, Building2, Camera, MapPin, PlayCircle, Ruler, Star, Tag } from "lucide-react";
import { motion } from "framer-motion";
import {
  PropertyDisplay,
  formatPrice,
  formatPricePerSquareMeter,
  getDiscountPercent,
  formatCountForCard,
  formatSquareMetersForCard,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
import { useLanguage } from "@/contexts/LanguageContext";

interface PropertyCardProps {
  property: PropertyDisplay;
  index?: number;
  priority?: boolean;
}

const typeLabelKey: Record<string, string> = {
  apartment: "type_apartment",
  home: "type_home",
  house: "type_house",
  villa: "type_villa",
  land: "type_land",
};

const PropertyCard = ({ property, index = 0, priority = false }: PropertyCardProps) => {
  const discount = getDiscountPercent(property.priceOriginal, property.priceDiscounted);
  const { t } = useLanguage();
  const effectivePrice = property.priceDiscounted || property.priceOriginal;
  const typeLabel = t(typeLabelKey[property.type] || "type_home");

  return (
    <motion.article
      className="property-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link to={`/property/${property.id}`} className="property-card-link" aria-label={`${t("property_view_details")}: ${property.title}`}>
        <div className="property-card-media">
          {property.photos[0] ? (
            <img
              src={property.photos[0]}
              alt={property.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
            />
          ) : (
            <div className="property-card-placeholder" />
          )}
          <div className="property-card-badges">
            <span className="property-card-badge property-card-badge-type">
              <Building2 size={13} /> {typeLabel}
            </span>
            {property.virtualTourUrl && (
              <span className="property-card-badge property-card-badge-tour">
                <PlayCircle size={13} /> {t("virtual_tour_title")}
              </span>
            )}
            {property.isFeatured && (
              <span className="property-card-badge property-card-badge-featured">
                <Star size={13} /> {t("index_featured_label")}
              </span>
            )}
            {discount > 0 && (
              <span className="property-card-badge property-card-badge-discount">
                <Tag size={13} /> -{discount}%
              </span>
            )}
          </div>
          {property.photos.length > 1 && (
            <span className="property-card-photo-count">
              <Camera size={14} /> {property.photos.length}
            </span>
          )}
          {property.status === "sold" && <div className="property-card-sold">{t("sold_label")}</div>}
        </div>

        <div className="property-card-body">
          <div className="property-card-location">
            <MapPin size={15} /> {property.location}
          </div>
          <h3 className="property-card-title">{property.title}</h3>
          <div className="property-card-price-row">
            <div>
              {property.priceDiscounted && <div className="property-card-old-price">{formatPrice(property.priceOriginal)}</div>}
              <div className="property-card-price">{formatPrice(effectivePrice)}</div>
            </div>
            <div className="property-card-per-sqm">{formatPricePerSquareMeter(effectivePrice, property.squareMeters)}</div>
          </div>
          <div className="property-card-metrics" aria-label={t("form_details")}>
            <span className="property-card-chip property-card-chip-primary">
              <Ruler size={15} /> {formatSquareMetersForCard(property.squareMeters)}
            </span>
            <span className="property-card-chip">
              <BedDouble size={15} /> {formatCountForCard(property.rooms, PROPERTY_FIELD_LIMITS.rooms.max)} {t("rooms_label")}
            </span>
            <span className="property-card-chip">
              <Bath size={15} /> {formatCountForCard(property.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)} {t("bathrooms_label")}
            </span>
          </div>
          <div className="property-card-action" aria-hidden="true">
            <span>{t("property_view_details")}</span> <ArrowUpRight size={15} />
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export const PropertyCardSkeleton = () => (
  <article className="property-card property-card-skeleton" aria-hidden="true">
    <div className="property-card-media" />
    <div className="property-card-body">
      <div className="property-card-skeleton-line short" />
      <div className="property-card-skeleton-line title" />
      <div className="property-card-price-row">
        <div className="property-card-skeleton-line price" />
        <div className="property-card-skeleton-line tiny" />
      </div>
      <div className="property-card-metrics">
        <span />
        <span />
        <span />
      </div>
    </div>
  </article>
);

export default PropertyCard;
