import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t("contact_toast"));
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">{t("contact_title")}</h1>
        <p className="text-muted-foreground mb-10">{t("contact_subtitle")}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { icon: MapPin, label: t("contact_address"), value: "Tiranë, Shqipëri" },
            { icon: Phone, label: t("contact_phone"), value: "+355 69 XXX XXXX" },
            { icon: Mail, label: t("contact_email_label"), value: "info@apro.al" },
          ].map((item) => (
            <div key={item.label} className="bg-card border border-border rounded-xl p-5 text-center">
              <item.icon className="w-6 h-6 text-accent mx-auto mb-2" />
              <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
              <div className="text-sm font-medium text-foreground">{item.value}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required type="text" placeholder={t("contact_name_placeholder")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 px-4 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent" />
            <input required type="email" placeholder={t("form_email")} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 px-4 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <input type="tel" placeholder={t("contact_phone_placeholder")} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-11 px-4 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent" />
          <textarea required rows={5} placeholder={t("form_message")} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none" />
          <button type="submit" className="h-11 px-8 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2">
            <Send className="w-4 h-4" /> {t("contact_send")}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Contact;
