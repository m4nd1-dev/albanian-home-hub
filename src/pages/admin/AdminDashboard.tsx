import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Building2, Eye, Home, TrendingUp } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Tables } from "@/integrations/supabase/types";
import { Skeleton } from "@/components/ui/skeleton";

const AdminDashboard = () => {
  const [properties, setProperties] = useState<Tables<"properties">[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    supabase.from("properties").select("*").is("deleted_at", null).then(({ data }) => {
      setProperties(data || []);
      setLoading(false);
    });
  }, []);

  const active = properties.filter((p) => p.status === "active").length;
  const sold = properties.filter((p) => p.status === "sold").length;
  const totalViews = properties.reduce((s, p) => s + p.views_count, 0);

  const stats = [
    { label: t("admin_total_properties"), value: properties.length, icon: Building2, color: "text-accent" },
    { label: t("admin_active"), value: active, icon: Home, color: "text-success" },
    { label: t("admin_sold"), value: sold, icon: TrendingUp, color: "text-accent" },
    { label: t("admin_total_views"), value: totalViews, icon: Eye, color: "text-muted-foreground" },
  ];

  if (loading)
    return (
      <div className="max-w-3xl mx-auto pb-8 space-y-6 animate-pulse">
        <div>
          <Skeleton className="h-8 w-64 mb-4" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-4 rounded" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>

        <Skeleton className="h-6 w-40" />

        {/* Desktop table skeleton */}
        <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-28" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-32" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-24" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3, 4].map((row) => (
                <tr key={row} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-36" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile list skeleton */}
        <div className="md:hidden space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between gap-3 mb-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-44 mb-2" />
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto pb-8">
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">{t("admin_dashboard")}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <div className="font-display text-2xl font-bold text-foreground">{s.value}</div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-lg font-semibold text-foreground mb-4">{t("admin_recent")}</h2>

      {/* Desktop table */}
      <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_title_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_location_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_price_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_status_col")}</th>
            </tr>
          </thead>
          <tbody>
            {properties.slice(0, 10).map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground font-medium">{p.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.location}</td>
                <td className="px-4 py-3 text-foreground">
                  {new Intl.NumberFormat("de-DE").format(p.price_original)} €
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      p.status === "active"
                        ? "bg-success/10 text-success"
                        : p.status === "sold"
                        ? "bg-accent/10 text-accent"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.status === "active"
                      ? t("admin_active")
                      : p.status === "sold"
                      ? t("admin_sold")
                      : t("admin_archived")}
                  </span>
                </td>
              </tr>
            ))}
            {properties.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  {t("admin_no_properties")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <div className="md:hidden space-y-3">
        {properties.slice(0, 10).map((p) => (
          <div key={p.id} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="text-foreground font-medium text-sm leading-snug">{p.title}</div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  p.status === "active"
                    ? "bg-success/10 text-success"
                    : p.status === "sold"
                    ? "bg-accent/10 text-accent"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {p.status === "active"
                  ? t("admin_active")
                  : p.status === "sold"
                  ? t("admin_sold")
                  : t("admin_archived")}
              </span>
            </div>
            <div className="text-xs text-muted-foreground mb-2">{p.location}</div>
            <div className="text-sm text-foreground font-semibold">
              {new Intl.NumberFormat("de-DE").format(p.price_original)} €
            </div>
          </div>
        ))}
        {properties.length === 0 && (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground">
            {t("admin_no_properties")}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
