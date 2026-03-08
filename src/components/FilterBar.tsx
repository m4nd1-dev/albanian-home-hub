import { Search, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface FilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  type: string;
  onTypeChange: (v: string) => void;
  sort: string;
  onSortChange: (v: string) => void;
  maxPrice: number;
  onMaxPriceChange: (v: number) => void;
}

const FilterBar = ({
  search, onSearchChange,
  type, onTypeChange,
  sort, onSortChange,
  maxPrice, onMaxPriceChange,
}: FilterBarProps) => {
  const { t } = useLanguage();

  return (
    <div className="bg-card border border-border rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-3">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={t("filter_search")}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-10 pl-10 pr-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        className="h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent"
      >
        <option value="all">{t("filter_all")}</option>
        <option value="apartment">{t("filter_apartments")}</option>
        <option value="home">{t("filter_homes")}</option>
      </select>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent"
      >
        <option value="price-asc">{t("filter_price_asc")}</option>
        <option value="price-desc">{t("filter_price_desc")}</option>
        <option value="newest">{t("filter_newest")}</option>
        <option value="largest">{t("filter_largest")}</option>
        <option value="most-viewed">{t("filter_most_viewed")}</option>
      </select>

      <div className="flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
        <input
          type="range"
          min={0}
          max={500000}
          step={5000}
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          className="w-28 accent-accent"
        />
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {maxPrice >= 500000 ? t("filter_no_limit") : `≤ ${(maxPrice / 1000).toFixed(0)}k €`}
        </span>
      </div>
    </div>
  );
};

export default FilterBar;
