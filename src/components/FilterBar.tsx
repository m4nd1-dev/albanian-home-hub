import { Search, SlidersHorizontal } from "lucide-react";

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
}: FilterBarProps) => (
  <div className="bg-card border border-border rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-3">
    <div className="flex-1 relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        type="text"
        placeholder="Kërko..."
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
      <option value="all">Të gjitha</option>
      <option value="apartment">Apartamente</option>
      <option value="home">Shtëpi</option>
    </select>

    <select
      value={sort}
      onChange={(e) => onSortChange(e.target.value)}
      className="h-10 px-3 rounded-lg bg-muted text-foreground text-sm border-0 focus:outline-none focus:ring-2 focus:ring-accent"
    >
      <option value="price-asc">Çmimi: Ulët → Lartë</option>
      <option value="price-desc">Çmimi: Lartë → Ulët</option>
      <option value="newest">Më të rejat</option>
      <option value="largest">Më të mëdhatë</option>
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
        {maxPrice >= 500000 ? "Pa limit" : `≤ ${(maxPrice / 1000).toFixed(0)}k €`}
      </span>
    </div>
  </div>
);

export default FilterBar;
