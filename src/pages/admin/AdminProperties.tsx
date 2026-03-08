import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

const AdminProperties = () => {
  const { role } = useAuth();
  const [properties, setProperties] = useState<Tables<"properties">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    const { data } = await supabase.from("properties").select("*").order("created_at", { ascending: false });
    setProperties(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProperties(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Jeni i sigurt që doni ta fshini?")) return;
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Prona u fshi!");
      fetchProperties();
    }
  };

  if (loading) return <div className="text-muted-foreground">Duke ngarkuar...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Pronat</h1>
        <Link
          to="/admin/properties/new"
          className="h-9 px-4 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Shto Pronë
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">Foto</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Titulli</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Tipi</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Çmimi</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Statusi</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Veprime</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  {p.photos?.[0] ? (
                    <img src={p.photos[0]} alt="" className="w-12 h-9 rounded object-cover" />
                  ) : (
                    <div className="w-12 h-9 rounded bg-muted" />
                  )}
                </td>
                <td className="px-4 py-3 text-foreground font-medium">{p.title}</td>
                <td className="px-4 py-3 text-muted-foreground capitalize">{p.type === "apartment" ? "Apartament" : "Shtëpi"}</td>
                <td className="px-4 py-3 text-foreground">{new Intl.NumberFormat("de-DE").format(p.price_original)} €</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.status === "active" ? "bg-success/10 text-success" :
                    p.status === "sold" ? "bg-accent/10 text-accent" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {p.status === "active" ? "Aktive" : p.status === "sold" ? "Shitur" : "Arkivuar"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link to={`/admin/properties/${p.id}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                      <Pencil className="w-4 h-4" />
                    </Link>
                    {role === "admin" && (
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {properties.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nuk ka prona ende.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProperties;
