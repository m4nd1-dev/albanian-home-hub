import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AdminProperties = () => {
  const { role } = useAuth();
  const { t } = useLanguage();
  const [properties, setProperties] = useState<Tables<"properties">[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchProperties = async () => {
    const { data } = await supabase.from("properties").select("*").order("created_at", { ascending: false });
    setProperties(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProperties(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("properties").delete().eq("id", deleteId);
    if (error) toast.error(error.message);
    else {
      toast.success(t("admin_deleted"));
      fetchProperties();
    }
    setDeleteId(null);
  };

  if (loading) return <div className="text-muted-foreground">{t("admin_loading")}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">{t("admin_properties")}</h1>
        <Link
          to="/admin/properties/new"
          className="h-9 px-4 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> {t("admin_add_property")}
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_photo_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_title_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_type_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_price_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_status_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_actions_col")}</th>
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
                <td className="px-4 py-3 text-muted-foreground capitalize">{p.type === "apartment" ? t("type_apartment") : t("type_home")}</td>
                <td className="px-4 py-3 text-foreground">{new Intl.NumberFormat("de-DE").format(p.price_original)} €</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.status === "active" ? "bg-success/10 text-success" :
                    p.status === "sold" ? "bg-accent/10 text-accent" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {p.status === "active" ? t("admin_active") : p.status === "sold" ? t("admin_sold") : t("admin_archived")}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link to={`/admin/properties/${p.id}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                      <Pencil className="w-4 h-4" />
                    </Link>
                    {role === "admin" && (
                      <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {properties.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">{t("admin_no_properties")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("admin_confirm_delete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("admin_confirm_delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("form_back")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("admin_deleted").replace("!", "")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminProperties;
