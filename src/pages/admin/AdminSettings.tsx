import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Settings, Globe, User, Building2, Save, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { Json } from "@/integrations/supabase/types";
import {
  validateProfileInput,
  validatePropertyDefaults,
  validateSiteSettings,
} from "@/lib/security-validation";

interface SiteSettings {
  site_name: string;
  hero_property_id: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  whatsapp_number: string;
}

interface PropertyDefaults {
  default_status: string;
  default_type: string;
  currency: string;
  price_label: string;
}

interface ProfileData {
  full_name: string;
  email: string;
  new_password: string;
  confirm_password: string;
}

const sectionAnim = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const InputField = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  disabled = false,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}) => (
  <div className="space-y-1.5">
    <Label className="text-sm font-medium">{label}</Label>
    <Input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
    />
  </div>
);

const AdminSettings = () => {
  const { user, role } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  const [site, setSite] = useState<SiteSettings>({
    site_name: "Apro",
    hero_property_id: "",
    contact_email: "",
    contact_phone: "",
    address: "",
    facebook_url: "",
    instagram_url: "",
    whatsapp_number: "",
  });
  const [heroOptions, setHeroOptions] = useState<Array<{ id: string; title: string }>>([]);

  const [propDefaults, setPropDefaults] = useState<PropertyDefaults>({
    default_status: "active",
    default_type: "apartment",
    currency: "EUR",
    price_label: "€",
  });

  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    email: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    const load = async () => {
      const { data: settings } = await supabase
        .from("site_settings")
        .select("key, value");

      if (settings) {
        const siteRow = settings.find((s) => s.key === "site");
        const propRow = settings.find((s) => s.key === "property_defaults");
        if (siteRow) {
          setSite((prev) => ({
            ...prev,
            ...(siteRow.value as Partial<SiteSettings>),
            hero_property_id:
              ((siteRow.value as Partial<SiteSettings>)?.hero_property_id as string | undefined) ?? "",
          }));
        }
        if (propRow) setPropDefaults(propRow.value as unknown as PropertyDefaults);
      }

      const { data: props } = await supabase
        .from("properties")
        .select("id, title")
        .eq("status", "active")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
      setHeroOptions((props ?? []) as Array<{ id: string; title: string }>);

      // Load profile
      if (user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("user_id", user.id)
          .maybeSingle();
        setProfile((p) => ({
          ...p,
          full_name: profileData?.full_name ?? "",
          email: user.email ?? "",
        }));
      }

      setLoading(false);
    };
    load();
  }, [user]);

  const saveSite = async () => {
    const validation = validateSiteSettings(site);
    if (validation.errors.length) {
      toast.error(validation.errors[0]);
      return;
    }
    setSaving("site");
    const { error } = await supabase
      .from("site_settings")
      .update({
        value: {
          ...validation.data,
          hero_property_id: site.hero_property_id,
        } satisfies Json,
        updated_at: new Date().toISOString(),
        updated_by: user?.id,
      })
      .eq("key", "site");
    setSaving(null);
    if (error) toast.error(error.message);
    else toast.success(t("settings_saved"));
  };

  const savePropDefaults = async () => {
    const validation = validatePropertyDefaults(propDefaults);
    if (validation.errors.length) {
      toast.error(validation.errors[0]);
      return;
    }
    setSaving("prop");
    const { error } = await supabase
      .from("site_settings")
      .update({
        value: validation.data satisfies Json,
        updated_at: new Date().toISOString(),
        updated_by: user?.id,
      })
      .eq("key", "property_defaults");
    setSaving(null);
    if (error) toast.error(error.message);
    else toast.success(t("settings_saved"));
  };

  const saveProfile = async () => {
    const validation = validateProfileInput(profile);
    if (validation.errors.length) {
      toast.error(validation.errors[0]);
      return;
    }
    setSaving("profile");

    // Update name
    const { error: nameErr } = await supabase
      .from("profiles")
      .update({ full_name: validation.data.full_name })
      .eq("user_id", user!.id);

    if (nameErr) {
      toast.error(nameErr.message);
      setSaving(null);
      return;
    }

    // Update password if provided
    if (validation.data.new_password) {
      const { error: pwErr } = await supabase.auth.updateUser({ password: validation.data.new_password });
      if (pwErr) {
        toast.error(pwErr.message);
        setSaving(null);
        return;
      }
      setProfile((p) => ({ ...p, new_password: "", confirm_password: "" }));
    }

    setSaving(null);
    toast.success(t("settings_saved"));
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto pb-8 space-y-6 animate-pulse">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>

        <div className="bg-muted/50 w-full sm:w-auto flex flex-wrap gap-2 p-3 rounded-xl">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-9 w-36 rounded-lg" />
          ))}
        </div>

        {/* Site Settings card skeleton (default tab) */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-5 border-b border-border">
            <Skeleton className="h-5 w-40 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="p-5 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-56" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>

            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-48" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>

            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-28 rounded-lg ml-auto" />
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = role === "admin";

  return (
    <motion.div initial="hidden" animate="visible" variants={sectionAnim} className="max-w-3xl mx-auto pb-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <Settings className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {t("admin_settings")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("settings_subtitle")}</p>
        </div>
      </div>

      <Tabs defaultValue="site" className="space-y-4">
        <TabsList className="bg-muted/50 w-full sm:w-auto flex flex-wrap">
          <TabsTrigger value="site" className="gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            {t("settings_site")}
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5">
            <User className="w-3.5 h-3.5" />
            {t("settings_profile")}
          </TabsTrigger>
          <TabsTrigger value="property" className="gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            {t("settings_property_defaults")}
          </TabsTrigger>
        </TabsList>

        {/* Site Settings */}
        <TabsContent value="site">
          <Card>
            <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <CardHeader>
              <CardTitle className="text-lg">{t("settings_site")}</CardTitle>
              <CardDescription>{t("settings_site_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <InputField label={t("settings_site_name")} value={site.site_name} onChange={(v) => setSite({ ...site, site_name: v })} disabled={!isAdmin} />

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">{t("settings_hero_property")}</Label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={site.hero_property_id}
                  onChange={(e) => setSite({ ...site, hero_property_id: e.target.value })}
                  disabled={!isAdmin}
                >
                  <option value="">{t("settings_hero_property_auto")}</option>
                  {heroOptions.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.title}
                    </option>
                  ))}
                </select>
              </div>
              
              <Separator />
              <p className="text-sm font-medium text-muted-foreground">{t("settings_contact_info")}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label={t("settings_email")} value={site.contact_email} onChange={(v) => setSite({ ...site, contact_email: v })} type="email" autoComplete="email" disabled={!isAdmin} />
                <InputField label={t("settings_phone")} value={site.contact_phone} onChange={(v) => setSite({ ...site, contact_phone: v })} disabled={!isAdmin} />
              </div>
              <InputField label={t("form_address_label")} value={site.address} onChange={(v) => setSite({ ...site, address: v })} disabled={!isAdmin} />

              <Separator />
              <p className="text-sm font-medium text-muted-foreground">{t("settings_social")}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="Facebook" value={site.facebook_url} onChange={(v) => setSite({ ...site, facebook_url: v })} placeholder="https://facebook.com/..." disabled={!isAdmin} />
                <InputField label="Instagram" value={site.instagram_url} onChange={(v) => setSite({ ...site, instagram_url: v })} placeholder="https://instagram.com/..." disabled={!isAdmin} />
              </div>
              <InputField label="WhatsApp" value={site.whatsapp_number} onChange={(v) => setSite({ ...site, whatsapp_number: v })} placeholder="+355..." disabled={!isAdmin} />

              {isAdmin && (
                <div className="pt-2">
                  <Button onClick={saveSite} disabled={saving === "site"}>
                    {saving === "site" ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
                    {t("form_save")}
                  </Button>
                </div>
              )}
            </CardContent>
            </form>
          </Card>
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile">
          <Card>
            <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <CardHeader>
              <CardTitle className="text-lg">{t("settings_profile")}</CardTitle>
              <CardDescription>{t("settings_profile_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <InputField label={t("settings_full_name")} value={profile.full_name} onChange={(v) => setProfile({ ...profile, full_name: v })} />
              <InputField label={t("settings_email")} value={profile.email} onChange={() => {}} autoComplete="email" disabled />

              <Separator />
              <p className="text-sm font-medium text-muted-foreground">{t("settings_change_password")}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label={t("settings_new_password")} value={profile.new_password} onChange={(v) => setProfile({ ...profile, new_password: v })} type="password" autoComplete="new-password" />
                <InputField label={t("settings_confirm_password")} value={profile.confirm_password} onChange={(v) => setProfile({ ...profile, confirm_password: v })} type="password" autoComplete="new-password" />
              </div>

              <div className="pt-2">
                <Button onClick={saveProfile} disabled={saving === "profile"}>
                  {saving === "profile" ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
                  {t("form_save")}
                </Button>
              </div>
            </CardContent>
            </form>
          </Card>
        </TabsContent>

        {/* Property Defaults */}
        <TabsContent value="property">
          <Card>
            <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <CardHeader>
              <CardTitle className="text-lg">{t("settings_property_defaults")}</CardTitle>
              <CardDescription>{t("settings_property_defaults_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">{t("settings_default_status")}</Label>
                  <Select value={propDefaults.default_status} onValueChange={(v) => setPropDefaults({ ...propDefaults, default_status: v })} disabled={!isAdmin}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("admin_active")}</SelectItem>
                      <SelectItem value="sold">{t("admin_sold")}</SelectItem>
                      <SelectItem value="archived">{t("admin_archived")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">{t("settings_default_type")}</Label>
                  <Select value={propDefaults.default_type} onValueChange={(v) => setPropDefaults({ ...propDefaults, default_type: v })} disabled={!isAdmin}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">{t("type_apartment")}</SelectItem>
                      <SelectItem value="house">{t("type_house")}</SelectItem>
                      <SelectItem value="villa">{t("type_villa")}</SelectItem>
                      <SelectItem value="land">{t("type_land")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">{t("settings_currency")}</Label>
                  <Select value={propDefaults.currency} onValueChange={(v) => {
                    const labels: Record<string, string> = { EUR: "€", USD: "$", ALL: "L" };
                    setPropDefaults({ ...propDefaults, currency: v, price_label: labels[v] || v });
                  }} disabled={!isAdmin}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="ALL">ALL (L)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <InputField label={t("settings_price_label")} value={propDefaults.price_label} onChange={(v) => setPropDefaults({ ...propDefaults, price_label: v })} disabled={!isAdmin} />
              </div>

              {isAdmin && (
                <div className="pt-2">
                  <Button onClick={savePropDefaults} disabled={saving === "prop"}>
                    {saving === "prop" ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
                    {t("form_save")}
                  </Button>
                </div>
              )}
            </CardContent>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
};

export default AdminSettings;
