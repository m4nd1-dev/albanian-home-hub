import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCategories } from "@/hooks/use-categories";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { AMENITY_KEYS } from "@/i18n/translations";
import { PROPERTY_FIELD_LIMITS } from "@/data/properties";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, Save, ArrowLeft, X, Upload, Plus, ImageOff, Star, DollarSign, Info, Layers, ArrowLeftRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

const AMENITY_OPTIONS = [
  "Ballkon", "Parking", "Ashensor", "Ngrohje Qendrore", "Mobiluar",
  "Kopsht", "Pishinë", "Garazh", "Sistem Sigurie", "Pamje Panoramike",
  "Tarracë", "Portier 24/7", "Klima", "Depo", "Rinovuar",
];

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
};

const parseNumberInput = (value: string): number | null => {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const getStoragePathFromPublicUrl = (url: string) => {
  const marker = "/storage/v1/object/public/property-images/";
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) return null;
  return decodeURIComponent(url.slice(markerIndex + marker.length).split("?")[0]);
};

const PropertyForm = () => {
  const { id } = useParams();
  const isEdit = id && id !== "new";
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(!!isEdit);
  const [saving, setSaving] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: "", description: "", type: "apartment" as string,
    location: "", address: "", square_meters: null as number | null, rooms: null as number | null, bathrooms: null as number | null,
    floor: null as number | null, total_floors: null as number | null,
    price_original: null as number | null, price_discounted: null as number | null,
    amenities: [] as string[], photos: [] as string[],
    google_maps_url: "", is_featured: false, status: "active",
    category_id: null as string | null,
  });

  const { data: categoryOptions = [] } = useCategories();
  const normalizedType = form.type === "home" ? "house" : form.type;
  const filteredCategoryOptions = categoryOptions.filter((category) => category.type === normalizedType);

  useEffect(() => {
    if (!isEdit) return;
    supabase.from("properties").select("*").eq("id", id).is("deleted_at", null).single().then(({ data, error }) => {
      if (error || !data) { navigate("/admin/properties"); return; }
      setForm({
        title: data.title, description: data.description, type: data.type === "home" ? "house" : data.type,
        location: data.location, address: data.address,
        square_meters: data.square_meters, rooms: data.rooms, bathrooms: data.bathrooms,
        floor: data.floor, total_floors: data.total_floors,
        price_original: data.price_original, price_discounted: data.price_discounted,
        amenities: data.amenities || [], photos: data.photos || [],
        google_maps_url: (data as any).google_maps_url || "",
        is_featured: data.is_featured, status: data.status,
        category_id: (data as any).category_id || null,
      });
      setLoading(false);
    });
  }, [id, isEdit, navigate]);

  useEffect(() => {
    if (!form.category_id) return;
    const selectedCategory = categoryOptions.find((category) => category.id === form.category_id);
    if (!selectedCategory) return;
    if (selectedCategory.type !== normalizedType) {
      setForm((prev) => ({ ...prev, category_id: null }));
    }
  }, [categoryOptions, form.category_id, normalizedType]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(t("form_upload_type_error"));
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        toast.error(t("form_upload_size_error"));
        continue;
      }
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("property-images").upload(path, file);
      if (error) { toast.error(t("form_upload_error") + ": " + error.message); continue; }
      const { data: { publicUrl } } = supabase.storage.from("property-images").getPublicUrl(path);
      setForm((prev) => ({ ...prev, photos: [...prev.photos, publicUrl] }));
    }
    setUploading(false);
  };

  const removePhoto = async (idx: number) => {
    const photo = form.photos[idx];
    const storagePath = getStoragePathFromPublicUrl(photo);
    if (storagePath) {
      const { error } = await supabase.storage.from("property-images").remove([storagePath]);
      if (error) toast.error(error.message);
    }
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }));
  };

  const movePhoto = (idx: number, direction: -1 | 1) => {
    const nextIndex = idx + direction;
    if (nextIndex < 0 || nextIndex >= form.photos.length) return;
    setForm((prev) => {
      const photos = [...prev.photos];
      [photos[idx], photos[nextIndex]] = [photos[nextIndex], photos[idx]];
      return { ...prev, photos };
    });
  };

  const addPhotoUrl = () => {
    if (!photoUrl) return;
    setForm((prev) => ({ ...prev, photos: [...prev.photos, photoUrl] }));
    setPhotoUrl("");
  };

  const toggleAmenity = (a: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = form.title.trim();
    const trimmedDescription = form.description.trim();
    const trimmedLocation = form.location.trim();

    if (!trimmedTitle) {
      toast.error(t("form_title_label") + " is required.");
      return;
    }
    if (!trimmedDescription) {
      toast.error(t("form_desc_label") + " is required.");
      return;
    }
    if (!trimmedLocation) {
      toast.error(t("form_location_label") + " is required.");
      return;
    }
    if (form.price_original == null) {
      toast.error(t("form_price_original") + " is required.");
      return;
    }
    if (form.square_meters == null) {
      toast.error("m² is required.");
      return;
    }
    if (form.rooms == null) {
      toast.error(t("form_rooms") + " is required.");
      return;
    }
    if (form.bathrooms == null) {
      toast.error(t("form_bathrooms") + " is required.");
      return;
    }
    if ((form.price_original ?? 0) < 0 || (form.square_meters ?? 0) < 0 || (form.rooms ?? 0) < 0 || (form.bathrooms ?? 0) < 0) {
      toast.error("Price, m², rooms, and bathrooms must be 0 or greater.");
      return;
    }
    const { rooms: rL, bathrooms: bL, squareMeters: sqL } = PROPERTY_FIELD_LIMITS;
    if (
      (form.rooms ?? 0) < rL.min ||
      (form.rooms ?? 0) > rL.max
    ) {
      toast.error(t("form_validation_rooms_range"));
      return;
    }
    if ((form.bathrooms ?? 0) < bL.min || (form.bathrooms ?? 0) > bL.max) {
      toast.error(t("form_validation_bathrooms_range"));
      return;
    }
    if (
      (form.square_meters ?? 0) < sqL.min ||
      (form.square_meters ?? 0) > sqL.max
    ) {
      toast.error(t("form_validation_sqm_range"));
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      title: trimmedTitle,
      description: trimmedDescription,
      location: trimmedLocation,
      square_meters: form.square_meters ?? 0,
      rooms: form.rooms ?? 0,
      bathrooms: form.bathrooms ?? 0,
      price_original: form.price_original ?? 0,
      price_discounted: form.price_discounted || null,
      floor: form.floor || null,
      total_floors: form.total_floors || null,
      google_maps_url: form.google_maps_url || null,
      type: form.type === "home" ? "house" : form.type,
      category_id: form.category_id || null,
      created_by: user?.id,
    };

    const tryFallback = async () => {
      if (isEdit) {
        const { error } = await supabase.from("properties").update(payload as Record<string, unknown>).eq("id", id);
        if (error) {
          toast.error(error.message);
        } else {
          toast.success(t("form_updated"));
          navigate("/admin/properties");
        }
      } else {
        const { error } = await supabase.from("properties").insert(payload as Record<string, unknown>);
        if (error) {
          toast.error(error.message);
        } else {
          toast.success(t("form_added"));
          navigate("/admin/properties");
        }
      }
    };

    try {
      if (isEdit) {
        const { data: res, error } = await supabase.functions.invoke("admin-properties", {
          body: { action: "update", id, ...payload },
        });
        if (res?.error || error) {
          await tryFallback();
        } else {
          toast.success(t("form_updated"));
          navigate("/admin/properties");
        }
      } else {
        const { data: res, error } = await supabase.functions.invoke("admin-properties", {
          body: { action: "create", ...payload },
        });
        if (res?.error || error) {
          await tryFallback();
        } else {
          toast.success(t("form_added"));
          navigate("/admin/properties");
        }
      }
    } catch {
      await tryFallback();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-6 w-32" />
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10" />)}
          </div>
        </div>
      </div>
    );
  }

  const inputClass = "w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm border border-transparent focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all";
  const labelClass = "text-sm font-medium text-foreground mb-1.5 block";

  return (
    <div className="max-w-3xl mx-auto pb-8">
      {/* Back + Title */}
      <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
        <button onClick={() => navigate("/admin/properties")} className="text-sm text-muted-foreground hover:text-accent mb-4 flex items-center gap-1.5 group transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> {t("form_back")}
        </button>
        <h1 className="font-display text-2xl font-bold text-foreground mb-6">
          {isEdit ? t("form_edit_title") : t("form_add_title")}
        </h1>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <motion.div custom={0} variants={sectionVariants} initial="hidden" animate="visible"
          className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Info className="w-4 h-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-foreground">{t("form_basic_info")}</h2>
          </div>
          <div>
            <label className={labelClass}>{t("form_title_label")} <span className="text-destructive">*</span></label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Apartament 2+1 në Bllok" />
          </div>
          <div>
            <label className={labelClass}>{t("form_desc_label")} <span className="text-destructive">*</span></label>
            <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg bg-muted text-foreground text-sm border border-transparent focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all resize-none"
              placeholder="Describe the property..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_type_label")}</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}>
                <option value="apartment">{t("type_apartment")}</option>
                <option value="house">{t("type_house")}</option>
                <option value="villa">{t("type_villa")}</option>
                <option value="land">{t("type_land")}</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{t("form_status_label")}</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                <option value="active">{t("admin_active")}</option>
                <option value="sold">{t("admin_sold")}</option>
                <option value="archived">{t("admin_archived")}</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>{t("form_category_label")}</label>
            <select value={form.category_id || ""} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })} className={inputClass}>
              <option value="">{t("form_category_none")}</option>
              {filteredCategoryOptions.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_location_label")} <span className="text-destructive">*</span></label>
              <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="e.g. Tiranë" />
            </div>
            <div>
              <label className={labelClass}>{t("form_address_label")}</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} placeholder="e.g. Rruga Myslym Shyri" />
            </div>
          </div>
        </motion.div>

        {/* Details */}
        <motion.div custom={1} variants={sectionVariants} initial="hidden" animate="visible"
          className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-4 h-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-foreground">{t("form_details")}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>m²</label>
              <input
                type="number"
                min={PROPERTY_FIELD_LIMITS.squareMeters.min}
                max={PROPERTY_FIELD_LIMITS.squareMeters.max}
                value={form.square_meters ?? ""}
                onChange={(e) => setForm({ ...form, square_meters: parseNumberInput(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>{t("form_rooms")}</label>
              <input
                type="number"
                min={PROPERTY_FIELD_LIMITS.rooms.min}
                max={PROPERTY_FIELD_LIMITS.rooms.max}
                value={form.rooms ?? ""}
                onChange={(e) => setForm({ ...form, rooms: parseNumberInput(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>{t("form_bathrooms")}</label>
              <input
                type="number"
                min={PROPERTY_FIELD_LIMITS.bathrooms.min}
                max={PROPERTY_FIELD_LIMITS.bathrooms.max}
                value={form.bathrooms ?? ""}
                onChange={(e) => setForm({ ...form, bathrooms: parseNumberInput(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>{t("form_floor")}</label>
              <input type="number" min={0} value={form.floor ?? ""} onChange={(e) => setForm({ ...form, floor: parseNumberInput(e.target.value) })} className={inputClass} />
            </div>
          </div>
        </motion.div>

        {/* Price */}
        <motion.div custom={2} variants={sectionVariants} initial="hidden" animate="visible"
          className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-foreground">{t("form_price_section")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_price_original")} <span className="text-destructive">*</span></label>
              <input required type="number" min={0} step={1} value={form.price_original ?? ""} onChange={(e) => setForm({ ...form, price_original: parseNumberInput(e.target.value) })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_price_discount")}</label>
              <input type="number" min={0} value={form.price_discounted ?? ""} onChange={(e) => setForm({ ...form, price_discounted: parseNumberInput(e.target.value) })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>{t("form_gmaps_label")}</label>
            <input type="url" value={form.google_maps_url} onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })} className={inputClass} placeholder="https://www.google.com/maps/embed?pb=..." />
            <div className="mt-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2.5 space-y-1.5">
              <p className="font-medium text-foreground/80">{t("form_gmaps_helper_title")}</p>
              <ol className="list-decimal list-inside space-y-0.5">
                <li>{t("form_gmaps_step1")}</li>
                <li>{t("form_gmaps_step2")}</li>
                <li>{t("form_gmaps_step3")}</li>
              </ol>
              <p className="text-muted-foreground/80">{t("form_gmaps_note")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Switch checked={form.is_featured} onCheckedChange={(checked) => setForm({ ...form, is_featured: checked })} />
            <div className="flex items-center gap-1.5 text-sm text-foreground">
              <Star className="w-3.5 h-3.5 text-accent" />
              {t("form_featured")}
            </div>
          </div>
        </motion.div>

        {/* Photos */}
        <motion.div custom={3} variants={sectionVariants} initial="hidden" animate="visible"
          className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_photos")}</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {form.photos.map((photo, i) => (
              <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden border border-border group">
                <img src={photo} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                <button type="button" onClick={() => movePhoto(i, -1)} disabled={i === 0} aria-label={t("form_photo_move_left")}
                  className="absolute top-1.5 left-1.5 w-6 h-6 bg-black/70 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all disabled:opacity-30">
                  <ArrowLeftRight className="w-3.5 h-3.5 rotate-180" />
                </button>
                <button type="button" onClick={() => movePhoto(i, 1)} disabled={i === form.photos.length - 1} aria-label={t("form_photo_move_right")}
                  className="absolute top-1.5 left-8 w-6 h-6 bg-black/70 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all disabled:opacity-30">
                  <ArrowLeftRight className="w-3.5 h-3.5 rotate-180" />
                </button>
                <button type="button" onClick={() => removePhoto(i)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
                  <X className="w-3.5 h-3.5" />
                </button>
                <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {i + 1}/{form.photos.length}
                </span>
              </div>
            ))}
            <label className={`aspect-[4/3] rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-accent hover:bg-accent/5 transition-all text-muted-foreground ${uploading ? "pointer-events-none opacity-50" : ""}`}>
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Upload className="w-5 h-5 mb-1" />
                  <span className="text-xs font-medium">{t("form_upload")}</span>
                </>
              )}
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
          {form.photos.length === 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
              <ImageOff className="w-4 h-4 shrink-0" />
              No photos added yet. Upload or paste a URL below.
            </div>
          )}
          <div>
            <label className={labelClass}>{t("form_photo_url")}</label>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://..."
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPhotoUrl(); } }}
                className={inputClass}
              />
              <button
                type="button"
                onClick={addPhotoUrl}
                disabled={!photoUrl}
                className="h-10 px-4 rounded-lg bg-muted text-foreground text-sm font-medium hover:bg-accent/10 transition-colors disabled:opacity-40 flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </div>
        </motion.div>

        {/* Amenities */}
        <motion.div custom={4} variants={sectionVariants} initial="hidden" animate="visible"
          className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-foreground">{t("form_amenities")}</h2>
            <span className="text-xs text-muted-foreground">{form.amenities.length} selected</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((a) => {
              const key = AMENITY_KEYS[a];
              const selected = form.amenities.includes(a);
              return (
                <button
                  key={a} type="button" onClick={() => toggleAmenity(a)}
                  className={`text-xs px-3.5 py-2 rounded-full font-medium transition-all ${
                    selected
                      ? "bg-accent text-accent-foreground shadow-sm scale-[1.02]"
                      : "bg-muted text-muted-foreground hover:bg-accent/10 hover:text-foreground"
                  }`}
                >
                  {selected && "✓ "}
                  {key ? t(key) : a}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Submit */}
        <motion.div custom={5} variants={sectionVariants} initial="hidden" animate="visible" className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="h-11 px-8 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-all hover:shadow-md flex items-center gap-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEdit ? t("form_save") : t("form_add_btn")}
          </button>
          <button type="button" onClick={() => navigate("/admin/properties")}
            className="h-11 px-6 rounded-lg bg-muted text-muted-foreground font-medium text-sm hover:bg-muted/80 transition-colors">
            {t("form_back")}
          </button>
        </motion.div>
      </form>
    </div>
  );
};

export default PropertyForm;
