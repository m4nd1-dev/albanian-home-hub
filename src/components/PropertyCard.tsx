import { Link } from "react-router-dom";
import {
  PropertyDisplay,
  formatPrice,
  formatCountForCard,
  formatSquareMetersForCard,
  getDisplayPrice,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
import { useLanguage } from "@/contexts/LanguageContext";

interface PropertyCardProps {
  property: PropertyDisplay;
  index?: number;
  variant?: "home" | "listing";
  swatchClassName?: string;
}

interface PropertyCardSkeletonProps {
  variant?: "home" | "listing";
  swatchClassName?: string;
}

const getCardClasses = (variant: "home" | "listing") => ({
  card: variant === "listing" ? "list-card" : "prop-card",
  image: variant === "listing" ? "list-card-img" : "prop-img",
  title: variant === "listing" ? "list-card-name" : "prop-name",
  location: variant === "listing" ? "list-card-location" : "prop-loc",
  price: variant === "listing" ? "list-card-price" : "prop-price",
});

export const PropertyCardSkeleton = ({
  variant = "home",
  swatchClassName = "swatch-1",
}: PropertyCardSkeletonProps) => {
  const { t } = useLanguage();
  const classes = getCardClasses(variant);

  return (
    <div className={classes.card}>
      <div className={classes.image}>
        <div className={`prop-thumb ${swatchClassName}`} />
      </div>
      <div className={classes.title} style={{ color: "var(--sand)" }}>
        {t("loading_label")}
      </div>
      <div className={classes.location}>&nbsp;</div>
    </div>
  );
};

const PropertyCard = ({ property, index = 0, variant = "home", swatchClassName = "swatch-1" }: PropertyCardProps) => {
  const { t } = useLanguage();
  const classes = getCardClasses(variant);

  return (
    <Link to={`/property/${property.id}`} className={classes.card}>
      <div className={classes.image}>
        {property.photos[0] ? (
          <img
            className="prop-thumb"
            src={property.photos[0]}
            alt={property.title}
            style={{ objectFit: "cover" }}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            {...(index === 0 ? { fetchPriority: "high" as const } : {})}
          />
        ) : (
          <div className={`prop-thumb ${swatchClassName}`} />
        )}
        {property.isFeatured && <div className="prop-badge">{t("index_featured_label")}</div>}
        {property.status === "sold" && <div className="prop-badge sold">{t("sold_label")}</div>}
      </div>
      <div className={classes.title}>{property.title}</div>
      <div className={classes.location}>📍 {property.location}</div>
      <div className="prop-details">
        <span className="prop-detail">
          🛏 {formatCountForCard(property.rooms, PROPERTY_FIELD_LIMITS.rooms.max)} {t("listing_card_beds")}
        </span>
        <span className="prop-detail">
          🛁 {formatCountForCard(property.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)} {t("listing_card_baths")}
        </span>
        <span className="prop-detail">📐 {formatSquareMetersForCard(property.squareMeters)}</span>
        <span className={classes.price}>{formatPrice(getDisplayPrice(property))}</span>
      </div>
    </Link>
  );
};

export default PropertyCard;
