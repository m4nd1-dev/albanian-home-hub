import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import PropertyCard from "@/components/PropertyCard";
import { getFeatured, getActive } from "@/data/properties";

const Index = () => {
  const featured = getFeatured();
  const recent = getActive().slice(0, 3);

  return (
    <div>
      <HeroSection />

      {/* Featured */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              Pronat e <span className="text-accent">Veçanta</span>
            </h2>
            <p className="text-muted-foreground text-sm mt-1">Zgjedhjet tona më të mira për ju</p>
          </div>
          <Link to="/properties" className="hidden md:flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            Shiko të gjitha <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {featured.map((p, i) => (
            <PropertyCard key={p.id} property={p} index={i} />
          ))}
        </div>
        <div className="md:hidden mt-6 text-center">
          <Link to="/properties" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            Shiko të gjitha <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-navy py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
            Gati për të gjetur shtëpinë e re?
          </h2>
          <p className="text-primary-foreground/70 mb-6 max-w-md mx-auto">
            Na kontaktoni sot dhe do t'ju ndihmojmë të gjeni pronën perfekte.
          </p>
          <Link
            to="/contact"
            className="inline-flex h-12 px-8 items-center rounded-xl bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Na Kontaktoni
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Index;
