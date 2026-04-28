import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useSiteSettings } from "@/hooks/use-site-settings";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const { t } = useLanguage();
  const { data: site } = useSiteSettings();
  useScrollReveal(".haven-home");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("contact-submit", {
        body: { ...form, source: "contact" },
      });
      if (error) throw error;
      trackEvent("Contact Form Submitted");
      toast.success(t("contact_toast"));
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("contact_send_error");
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <HavenShell activeNav="contact">
      <Helmet>
        <title>{t("meta_contact_title")}</title>
        <meta name="description" content={t("meta_contact_description")} />
        <meta property="og:title" content={t("meta_contact_title")} />
        <meta property="og:description" content={t("meta_contact_description")} />
      </Helmet>
      {/* CONTACT SECTION */}
      <section className="section contact-main haven-reveal">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="contact-grid">
            <div>
              <div className="eyebrow" style={{ marginBottom: 14 }}>
                {t("contact_eyebrow")}
              </div>
              <h1 className="section-title">
                {t("contact_heading_line_1")}
                <br />
                <em>{t("contact_heading_line_2")}</em>
              </h1>
              <div className="contact-left-blocks">
                <div>
                  <div className="contact-block-label">{t("contact_address")}</div>
                  <p className="contact-block-text">{site?.address || t("contact_address_value")}</p>
                </div>
                <div>
                  <div className="contact-block-label">{t("contact_phone")}</div>
                  <p className="contact-block-text">
                    <a href={`tel:${(site?.contact_phone || "").replace(/\s/g, "")}`}>{site?.contact_phone}</a>
                  </p>
                </div>
                <div>
                  <div className="contact-block-label">{t("contact_email_label")}</div>
                  <p className="contact-block-text">
                    <a href={`mailto:${site?.contact_email}`}>{site?.contact_email}</a>
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="contact-form-card"
              autoComplete="off"
            >
              <h3 className="contact-form-title">{t("contact_title")}</h3>
              <div className="contact-row contact-row-two">
                <div className="contact-field">
                  <label className="contact-label">{t("contact_name_placeholder")} *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="contact-input"
                    autoComplete="name"
                  />
                </div>
                <div className="contact-field">
                  <label className="contact-label">{t("form_email")} *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="contact-input"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="contact-row contact-field">
                <label className="contact-label">{t("contact_phone_placeholder")}</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="contact-input"
                  autoComplete="tel"
                />
              </div>
              <div className="contact-row contact-field">
                <label className="contact-label">{t("form_message")} *</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="contact-textarea"
                  autoComplete="off"
                />
              </div>
              <button
                type="submit"
                className="contact-submit"
                disabled={sending}
              >
                <Send className="w-4 h-4" /> {sending ? "…" : t("contact_send")}
              </button>
            </form>
          </div>
        </motion.div>
      </section>
    </HavenShell>
  );
};

export default Contact;
