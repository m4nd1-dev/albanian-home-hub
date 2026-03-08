import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Building2, Eye, Home, TrendingUp } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const AdminDashboard = () => {
  const [properties, setProperties] = useState<Tables<"properties">[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("properties").select("*").then(({ data }) => {
      setProperties(data || []);
      setLoading(false);
    });
  }, []);

  const active = properties.filter((p) => p.status === "active").length;
  const sold = properties.filter((p) => p.status === "sold").length;
  const totalViews = properties.reduce((s, p) => s + p.views_count, 0);

  const stats = [
    { label: "Prona Gjithsej", value: properties.length, icon: Building2, color: "text-accent" },
    { label: "Aktive", value: active, icon: Home, color: "text-success" },
    { label: "Shitura", value: sold, icon: TrendingUp, color: "text-accent" },
    { label: "Shikime Totale", value: totalViews, icon: Eye, color: "text-muted-foreground" },
  ];

  if (loading) return <div className="text-muted-foreground">Duke ngarkuar...</div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Dashboard</h1>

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

      <h2 className="font-display text-lg font-semibold text-foreground mb-4">Pronat e Fundit</h2>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">Titulli</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Vendndodhja</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Çmimi</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Statusi</th>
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
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.status === "active" ? "bg-success/10 text-success" :
                    p.status === "sold" ? "bg-accent/10 text-accent" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {p.status === "active" ? "Aktive" : p.status === "sold" ? "Shitur" : "Arkivuar"}
                  </span>
                </td>
              </tr>
            ))}
            {properties.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Nuk ka prona ende.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
