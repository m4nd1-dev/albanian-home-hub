import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyCard from "@/components/PropertyCard";
import FilterBar from "@/components/FilterBar";
import { useActiveProperties } from "@/hooks/use-properties";
import { useLanguage } from "@/contexts/LanguageContext";

const Properties = () => {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("price-asc");
  const [maxPrice, setMaxPrice] = useState(500000);
  const { t } = useLanguage();

  const { data: properties = [], isLoading } = useActiveProperties();

  const filtered = useMemo(() => {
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
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-foreground mb-2">{t("properties_title")}</h1>
      <p className="text-muted-foreground text-sm mb-6">{filtered.length} {t("properties_count")}</p>

      <FilterBar
        search={search} onSearchChange={setSearch}
        type={type} onTypeChange={setType}
        sort={sort} onSortChange={setSort}
        maxPrice={maxPrice} onMaxPriceChange={setMaxPrice}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl border border-border animate-pulse aspect-[3/4]" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p, i) => (
            <PropertyCard key={p.id} property={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg">{t("no_results")}</p>
          <p className="text-sm mt-1">{t("no_results_hint")}</p>
        </div>
      )}
    </div>
  );
};

export default Properties;
