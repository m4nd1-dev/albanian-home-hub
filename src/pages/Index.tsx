import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import PropertyCard from "@/components/PropertyCard";
import { useFeaturedProperties } from "@/hooks/use-properties";
import { useLanguage } from "@/contexts/LanguageContext";

const Index = () => {
  const { data: featured = [], isLoading } = useFeaturedProperties();
  const { t } = useLanguage();

  return (
    <div>
      <HeroSection />

      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              {t("featured_title")} <span className="text-accent">{t("featured_highlight")}</span>
            </h2>
            <p className="text-muted-foreground text-sm mt-1">{t("featured_subtitle")}</p>
          </div>
          <Link to="/properties" className="hidden md:flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            {t("view_all")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-card rounded-xl border border-border animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featured.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
        )}
        <div className="md:hidden mt-6 text-center">
          <Link to="/properties" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            {t("view_all")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="bg-gradient-navy py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
            {t("cta_title")}
          </h2>
          <p className="text-primary-foreground/70 mb-6 max-w-md mx-auto">
            {t("cta_subtitle")}
          </p>
          <Link
            to="/contact"
            className="inline-flex h-12 px-8 items-center rounded-xl bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            {t("cta_button")}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Index;
