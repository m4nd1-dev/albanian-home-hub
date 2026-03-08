import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const HeroSection = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/properties${search ? `?q=${encodeURIComponent(search)}` : ""}`);
  };

  return (
    <section className="relative bg-gradient-hero min-h-[520px] flex items-center overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
        <div className="absolute bottom-10 right-20 w-96 h-96 rounded-full bg-accent blur-3xl" />
      </div>

      <div className="container mx-auto px-4 py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl"
        >
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-4">
            {t("hero_title_1")}{" "}
            <span className="text-gradient-gold">{t("hero_title_2")}</span>
          </h1>
          <p className="text-primary-foreground/70 text-lg md:text-xl mb-8 font-body max-w-lg">
            {t("hero_subtitle")}
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder={t("hero_search_placeholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 pl-12 pr-4 rounded-xl bg-card text-foreground placeholder:text-muted-foreground text-sm font-body border border-border focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity shadow-[var(--shadow-hero)]"
            >
              {t("hero_search_btn")}
            </button>
          </form>

          <div className="flex gap-6 mt-10">
            {[
              { num: "150+", label: t("hero_stat_properties") },
              { num: "50+", label: t("hero_stat_clients") },
              { num: "10+", label: t("hero_stat_areas") },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-display text-2xl font-bold text-accent">{s.num}</div>
                <div className="text-xs text-primary-foreground/60">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
