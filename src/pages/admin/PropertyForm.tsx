import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { AMENITY_KEYS } from "@/i18n/translations";
import { toast } from "sonner";
import { Loader2, Save, ArrowLeft, X, Upload } from "lucide-react";

const AMENITY_OPTIONS = [
  "Ballkon", "Parking", "Ashensor", "Ngrohje Qendrore", "Mobiluar",
  "Kopsht", "Pishinë", "Garazh", "Sistem Sigurie", "Pamje Panoramike",
  "Tarracë", "Portier 24/7", "Klima", "Depo", "Rinovuar",
];

const PropertyForm = () => {
  const { id } = useParams();
  const isEdit = id && id !== "new";
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(!!isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "", description: "", type: "apartment" as string,
    location: "", address: "", square_meters: 0, rooms: 0, bathrooms: 0,
    floor: null as number | null, total_floors: null as number | null,
    price_original: 0, price_discounted: null as number | null,
    amenities: [] as string[], photos: [] as string[],
    virtual_tour_url: "", is_featured: false, status: "active",
  });

  useEffect(() => {
    if (!isEdit) return;
    supabase.from("properties").select("*").eq("id", id).single().then(({ data, error }) => {
      if (error || !data) { navigate("/admin/properties"); return; }
      setForm({
        title: data.title, description: data.description, type: data.type,
        location: data.location, address: data.address,
        square_meters: data.square_meters, rooms: data.rooms, bathrooms: data.bathrooms,
        floor: data.floor, total_floors: data.total_floors,
        price_original: data.price_original, price_discounted: data.price_discounted,
        amenities: data.amenities || [], photos: data.photos || [],
        virtual_tour_url: data.virtual_tour_url || "",
        is_featured: data.is_featured, status: data.status,
      });
      setLoading(false);
    });
  }, [id, isEdit, navigate]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("property-images").upload(path, file);
      if (error) { toast.error(t("form_upload_error") + ": " + error.message); continue; }
      const { data: { publicUrl } } = supabase.storage.from("property-images").getPublicUrl(path);
      setForm((prev) => ({ ...prev, photos: [...prev.photos, publicUrl] }));
    }
  };

  const removePhoto = (idx: number) => {
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }));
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
    setSaving(true);

    const payload = {
      ...form,
      price_discounted: form.price_discounted || null,
      floor: form.floor || null,
      total_floors: form.total_floors || null,
      virtual_tour_url: form.virtual_tour_url || null,
      created_by: user?.id,
    };

    if (isEdit) {
      const { error } = await supabase.from("properties").update(payload).eq("id", id);
      if (error) toast.error(error.message);
      else { toast.success(t("form_updated")); navigate("/admin/properties"); }
    } else {
      const { error } = await supabase.from("properties").insert(payload);
      if (error) toast.error(error.message);
      else { toast.success(t("form_added")); navigate("/admin/properties"); }
    }
    setSaving(false);
  };

  if (loading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> {t("admin_loading")}</div>;

  const inputClass = "w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent";
  const labelClass = "text-sm font-medium text-foreground mb-1 block";

  return (
    <div className="max-w-3xl">
      <button onClick={() => navigate("/admin/properties")} className="text-sm text-muted-foreground hover:text-accent mb-4 flex items-center gap-1">
        <ArrowLeft className="w-4 h-4" /> {t("form_back")}
      </button>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">
        {isEdit ? t("form_edit_title") : t("form_add_title")}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_basic_info")}</h2>
          <div>
            <label className={labelClass}>{t("form_title_label")} *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t("form_desc_label")} *</label>
            <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_type_label")}</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}>
                <option value="apartment">{t("type_apartment")}</option>
                <option value="home">{t("type_home")}</option>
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_location_label")} *</label>
              <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_address_label")}</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_details")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>m²</label>
              <input type="number" min={0} value={form.square_meters} onChange={(e) => setForm({ ...form, square_meters: +e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_rooms")}</label>
              <input type="number" min={0} value={form.rooms} onChange={(e) => setForm({ ...form, rooms: +e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_bathrooms")}</label>
              <input type="number" min={0} value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: +e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_floor")}</label>
              <input type="number" min={0} value={form.floor ?? ""} onChange={(e) => setForm({ ...form, floor: e.target.value ? +e.target.value : null })} className={inputClass} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_price_section")}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("form_price_original")} *</label>
              <input required type="number" min={0} value={form.price_original} onChange={(e) => setForm({ ...form, price_original: +e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t("form_price_discount")}</label>
              <input type="number" min={0} value={form.price_discounted ?? ""} onChange={(e) => setForm({ ...form, price_discounted: e.target.value ? +e.target.value : null })} className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="accent-accent" />
            {t("form_featured")}
          </label>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_photos")}</h2>
          <div className="flex flex-wrap gap-3">
            {form.photos.map((photo, i) => (
              <div key={i} className="relative w-24 h-20 rounded-lg overflow-hidden border border-border group">
                <img src={photo} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-accent transition-colors text-muted-foreground">
              <Upload className="w-5 h-5 mb-1" />
              <span className="text-xs">{t("form_upload")}</span>
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          <div>
            <label className={labelClass}>{t("form_photo_url")}</label>
            <div className="flex gap-2">
              <input
                id="photo-url"
                type="url"
                placeholder="https://..."
                className={inputClass}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const input = e.target as HTMLInputElement;
                    if (input.value) {
                      setForm((prev) => ({ ...prev, photos: [...prev.photos, input.value] }));
                      input.value = "";
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("form_amenities")}</h2>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((a) => {
              const key = AMENITY_KEYS[a];
              return (
                <button
                  key={a} type="button" onClick={() => toggleAmenity(a)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                    form.amenities.includes(a)
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent/10"
                  }`}
                >
                  {key ? t(key) : a}
                </button>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="h-11 px-8 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isEdit ? t("form_save") : t("form_add_btn")}
        </button>
      </form>
    </div>
  );
};

export default PropertyForm;
