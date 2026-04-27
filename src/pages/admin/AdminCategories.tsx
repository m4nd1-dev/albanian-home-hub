import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  categoriesQueryKey,
  useCategories,
  type CategoryRow,
  propertyTypes,
  type PropertyType,
} from "@/hooks/use-categories";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, X, FolderTree } from "lucide-react";
import { validateCategoryInput } from "@/lib/security-validation";

const AdminCategories = () => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { data: categories = [], isLoading: loading } = useCategories();
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<PropertyType>("apartment");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<PropertyType>("apartment");

  const refetchCategories = () => queryClient.invalidateQueries({ queryKey: categoriesQueryKey });

  const handleAdd = async () => {
    const { data, errors } = validateCategoryInput(newName, newType);
    if (errors.length) {
      toast.error(errors[0]);
      return;
    }
    setAdding(true);
    const { error } = await supabase.from("categories").insert({
      name: data.name,
      type: data.type,
      parent_id: null,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(t("category_added"));
      setNewName("");
      setNewType("apartment");
      await refetchCategories();
    }
    setAdding(false);
  };

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditType(cat.type);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditType("apartment");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const { data, errors } = validateCategoryInput(editName, editType);
    if (errors.length) {
      toast.error(errors[0]);
      return;
    }
    const { error } = await supabase
      .from("categories")
      .update({ name: data.name, type: data.type, parent_id: null })
      .eq("id", editingId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(t("category_updated"));
      await refetchCategories();
    }
    cancelEdit();
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("category_confirm_delete"))) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(t("category_deleted"));
      await refetchCategories();
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/40";
  const btnClass =
    "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors";

  const typeLabel = (type: PropertyType) => {
    if (type === "house") return t("type_house");
    if (type === "villa") return t("type_villa");
    if (type === "land") return t("type_land");
    return t("type_apartment");
  };

  const renderCategory = (cat: CategoryRow) => {
    const isEditing = editingId === cat.id;

    return (
      <div key={cat.id}>
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-lg group transition-colors hover:bg-muted/50"
        >
          <FolderTree className="w-4 h-4 text-accent shrink-0" />

          {isEditing ? (
            <div className="flex items-center gap-2 flex-1">
              <input
                className={inputClass}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") cancelEdit(); }}
                autoFocus
              />
              <select
                className={inputClass}
                value={editType}
                onChange={(e) => setEditType(e.target.value as PropertyType)}
              >
                {propertyTypes.map((type) => (
                  <option key={type} value={type}>{typeLabel(type)}</option>
                ))}
              </select>
              <button onClick={saveEdit} className={`${btnClass} text-green-600 hover:bg-green-50`}>
                <Check className="w-4 h-4" />
              </button>
              <button onClick={cancelEdit} className={`${btnClass} text-muted-foreground hover:bg-muted`}>
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <span className="flex-1 text-sm text-foreground font-medium">{cat.name}</span>
              <span className="text-xs text-muted-foreground">{typeLabel(cat.type)}</span>
              <button
                onClick={() => startEdit(cat)}
                className={`${btnClass} text-muted-foreground hover:bg-muted opacity-0 group-hover:opacity-100`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className={`${btnClass} text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground">{t("categories_title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("categories_subtitle")}</p>
      </div>

      {/* Add form */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <h2 className="text-sm font-semibold text-foreground">{t("category_add")}</h2>
        <p className="text-xs text-muted-foreground">
          Add categories and assign each one to a property type.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            className={inputClass}
            placeholder={t("category_name")}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
          />
          <select
            className={inputClass}
            value={newType}
            onChange={(e) => setNewType(e.target.value as PropertyType)}
          >
            {propertyTypes.map((type) => (
              <option key={type} value={type}>{typeLabel(type)}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleAdd}
          disabled={adding || !newName.trim()}
          className={`${btnClass} bg-accent text-white hover:bg-accent/90 disabled:opacity-50`}
        >
          <Plus className="w-4 h-4" /> {t("category_add")}
        </button>
      </div>

      {/* Category tree */}
      <div className="bg-card border border-border rounded-xl p-4">
        {loading ? (
          <p className="text-sm text-muted-foreground py-4 text-center">{t("admin_loading")}</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">{t("category_no_categories")}</p>
        ) : (
          <div className="space-y-4">
            {propertyTypes.map((type) => {
              const inType = categories.filter((cat) => cat.type === type);
              if (inType.length === 0) return null;
              return (
                <div key={type} className="border border-border rounded-lg">
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground border-b border-border">
                    {typeLabel(type)}
                  </div>
                  <div className="divide-y divide-border">
                    {inType.map((cat) => renderCategory(cat))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCategories;
