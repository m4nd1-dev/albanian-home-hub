import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Bath, BedDouble, Eye, Plus, Pencil, Ruler, Search, Trash2, Building2, ImageOff } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import type { Tables } from "@/integrations/supabase/types";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCountForCard,
  formatPrice,
  formatPricePerSquareMeter,
  formatSquareMetersForCard,
  PROPERTY_FIELD_LIMITS,
} from "@/data/properties";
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
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchProperties = async () => {
    const { data } = await supabase.from("properties").select("*").is("deleted_at", null).order("created_at", { ascending: false });
    setProperties(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProperties(); }, []);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const matchesSearch = !search || 
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.location.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [properties, search, statusFilter]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const { data, error } = await supabase.functions.invoke("admin-properties", {
      body: { action: "delete", id: deleteId },
    });
    if (data?.error || error) {
      const now = new Date().toISOString();
      const { error: updateError } = await supabase
        .from("properties")
        .update({ deleted_at: now, updated_at: now })
        .eq("id", deleteId);
      if (updateError) {
        toast.error((data?.error as string) ?? error?.message ?? updateError.message ?? t("admin_deleted_error"));
      } else {
        toast.success(t("admin_deleted"));
        fetchProperties();
      }
    } else {
      toast.success(t("admin_deleted"));
      fetchProperties();
    }
    setDeleteId(null);
  };

  const statusCounts = useMemo(() => ({
    all: properties.length,
    active: properties.filter((p) => p.status === "active").length,
    sold: properties.filter((p) => p.status === "sold").length,
    archived: properties.filter((p) => p.status === "archived").length,
  }), [properties]);

  const statusBtnClass = (s: string) =>
    `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
      statusFilter === s
        ? "bg-accent text-accent-foreground shadow-sm"
        : "text-muted-foreground hover:bg-muted"
    }`;

  const statusBadge = (status: string) => {
    const styles = status === "active"
      ? "bg-success/10 text-success"
      : status === "sold"
      ? "bg-accent/10 text-accent"
      : "bg-muted text-muted-foreground";
    const label = status === "active" ? t("admin_active") : status === "sold" ? t("admin_sold") : t("admin_archived");
    return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles}`}>{label}</span>;
  };

  const typeLabel = (type: string) => {
    if (type === "apartment") return t("type_apartment");
    if (type === "villa") return t("type_villa");
    if (type === "land") return t("type_land");
    return t("type_house");
  };

  const deleteTarget = properties.find((p) => p.id === deleteId);

  return (
    <div className="max-w-6xl mx-auto pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">{t("admin_properties")}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {properties.length} {t("properties_count")}
          </p>
        </div>
        <Link
          to="/admin/properties/new"
          className="h-10 px-5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-all hover:shadow-md flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" /> {t("admin_add_property")}
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("filter_search")}
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-muted text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-card border border-border rounded-lg p-1">
          <button onClick={() => setStatusFilter("all")} className={statusBtnClass("all")}>
            {t("filter_all")} ({statusCounts.all})
          </button>
          <button onClick={() => setStatusFilter("active")} className={statusBtnClass("active")}>
            {t("admin_active")} ({statusCounts.active})
          </button>
          <button onClick={() => setStatusFilter("sold")} className={statusBtnClass("sold")}>
            {t("admin_sold")} ({statusCounts.sold})
          </button>
          <button onClick={() => setStatusFilter("archived")} className={statusBtnClass("archived")}>
            {t("admin_archived")} ({statusCounts.archived})
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="w-14 h-10 rounded" />
              <Skeleton className="h-4 flex-1 max-w-[200px]" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
      )}

      {/* Desktop Table */}
      {!loading && (
        <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left bg-muted/30">
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_photo_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_title_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_price_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_area_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_rooms_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_bathrooms_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_status_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_views_col")}</th>
                <th className="px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wider">{t("admin_actions_col")}</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group"
                  >
                    <td className="px-4 py-3">
                      {p.photos?.[0] ? (
                        <img src={p.photos[0]} alt="" className="w-14 h-10 rounded-md object-cover ring-1 ring-border" loading="lazy" decoding="async" />
                      ) : (
                        <div className="w-14 h-10 rounded-md bg-muted flex items-center justify-center">
                          <ImageOff className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 min-w-[220px]">
                      <div className="text-foreground font-medium leading-tight">{p.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{p.location}</div>
                      <div className="text-[11px] text-muted-foreground mt-1 uppercase tracking-wide">{typeLabel(p.type)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-foreground font-bold tabular-nums">{formatPrice(Number(p.price_discounted || p.price_original))}</div>
                      {p.price_discounted && (
                        <div className="text-xs text-muted-foreground line-through tabular-nums">{formatPrice(Number(p.price_original))}</div>
                      )}
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        {formatPricePerSquareMeter(Number(p.price_discounted || p.price_original), p.square_meters)}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-muted-foreground" />
                        {formatSquareMetersForCard(p.square_meters)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-muted-foreground" />
                        {formatCountForCard(p.rooms, PROPERTY_FIELD_LIMITS.rooms.max)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Bath className="w-3.5 h-3.5 text-muted-foreground" />
                        {formatCountForCard(p.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)}
                      </span>
                    </td>
                    <td className="px-4 py-3">{statusBadge(p.status)}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        {new Intl.NumberFormat("de-DE").format(p.views_count)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <Link
                          to={`/admin/properties/${p.id}`}
                          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        {role === "admin" && (
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <Building2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                    <p className="text-muted-foreground font-medium">{t("admin_no_properties")}</p>
                    {search && <p className="text-xs text-muted-foreground mt-1">{t("no_results_hint")}</p>}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile Cards */}
      {!loading && (
        <div className="md:hidden space-y-3">
          <AnimatePresence>
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
                className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex gap-3">
                  {p.photos?.[0] ? (
                    <img src={p.photos[0]} alt="" className="w-20 h-16 rounded-lg object-cover ring-1 ring-border shrink-0" loading="lazy" decoding="async" />
                  ) : (
                    <div className="w-20 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <ImageOff className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-foreground font-semibold text-sm truncate">{p.title}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{p.location}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 uppercase tracking-wide">{typeLabel(p.type)}</p>
                      </div>
                      {statusBadge(p.status)}
                    </div>
                    <div className="mt-3">
                      <div className="text-foreground font-bold text-lg tabular-nums leading-none">
                        {formatPrice(Number(p.price_discounted || p.price_original))}
                      </div>
                      <div className="text-xs text-muted-foreground tabular-nums mt-1">
                        {formatPricePerSquareMeter(Number(p.price_discounted || p.price_original), p.square_meters)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-4 text-xs">
                  <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-muted px-2 py-2 tabular-nums">
                    <Ruler className="w-3.5 h-3.5" /> {formatSquareMetersForCard(p.square_meters)}
                  </span>
                  <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-muted px-2 py-2 tabular-nums">
                    <BedDouble className="w-3.5 h-3.5" /> {formatCountForCard(p.rooms, PROPERTY_FIELD_LIMITS.rooms.max)}
                  </span>
                  <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-muted px-2 py-2 tabular-nums">
                    <Bath className="w-3.5 h-3.5" /> {formatCountForCard(p.bathrooms, PROPERTY_FIELD_LIMITS.bathrooms.max)}
                  </span>
                  <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-muted px-2 py-2 tabular-nums">
                    <Eye className="w-3.5 h-3.5" /> {new Intl.NumberFormat("de-DE").format(p.views_count)}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-1 mt-3">
                  <Link
                    to={`/admin/properties/${p.id}`}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  {role === "admin" && (
                    <button
                      onClick={() => setDeleteId(p.id)}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <Building2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground font-medium">{t("admin_no_properties")}</p>
              {search && <p className="text-xs text-muted-foreground mt-1">{t("no_results_hint")}</p>}
            </div>
          )}
        </div>
      )}

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("admin_confirm_delete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && (
                <span className="font-medium text-foreground">"{deleteTarget.title}"</span>
              )}{" "}
              — this action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("form_back")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <Trash2 className="w-4 h-4 mr-1" />
              {t("admin_deleted").replace("!", "")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminProperties;
