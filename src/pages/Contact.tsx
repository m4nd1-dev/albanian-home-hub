import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const { t } = useLanguage();
  useScrollReveal(".haven-home");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t("contact_toast"));
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <HavenShell activeNav="contact">
      {/* CONTACT SECTION */}
      <section className="section contact-main haven-reveal">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="contact-grid">
            <div>
              <div className="eyebrow" style={{ marginBottom: 14 }}>
                Get in Touch
              </div>
              <h1 className="section-title">
                Let&apos;s Find Your
                <br />
                <em>Dream Home</em>
              </h1>
              <div className="contact-left-blocks">
                <div>
                  <div className="contact-block-label">{t("contact_address")}</div>
                  <p className="contact-block-text">Tiranë, Shqipëri</p>
                </div>
                <div>
                  <div className="contact-block-label">{t("contact_phone")}</div>
                  <p className="contact-block-text">+355 69 XXX XXXX</p>
                </div>
                <div>
                  <div className="contact-block-label">{t("contact_email_label")}</div>
                  <p className="contact-block-text">info@apro.al</p>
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
              >
                <Send className="w-4 h-4" /> {t("contact_send")}
              </button>
            </form>
          </div>
        </motion.div>
      </section>
    </HavenShell>
  );
};

export default Contact;
