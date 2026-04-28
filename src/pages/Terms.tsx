import { Helmet } from "react-helmet-async";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useLanguage } from "@/contexts/LanguageContext";

const Terms = () => {
  const { t } = useLanguage();
  useScrollReveal(".haven-home");

  const sections = [
    ["terms_use_title", "terms_use_body"],
    ["terms_listing_title", "terms_listing_body"],
    ["terms_inquiries_title", "terms_inquiries_body"],
    ["terms_liability_title", "terms_liability_body"],
    ["terms_contact_title", "terms_contact_body"],
  ] as const;

  return (
    <HavenShell>
      <Helmet>
        <title>{t("meta_terms_title")}</title>
        <meta name="description" content={t("meta_terms_description")} />
      </Helmet>

      <section className="section haven-reveal" style={{ maxWidth: 720, margin: "0 auto" }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>{t("terms_eyebrow")}</div>
        <h1 className="section-title"><em>{t("terms_title")}</em></h1>
        <p style={{ marginTop: 8, color: "var(--warm-gray)", fontSize: 13, letterSpacing: "0.04em" }}>
          {t("terms_last_updated")}
        </p>

        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 36, lineHeight: 1.8, color: "var(--charcoal)" }}>
          {sections.map(([titleKey, bodyKey]) => (
            <div key={titleKey}>
              <h3 className="detail-subtitle">{t(titleKey)}</h3>
              <p>{t(bodyKey)}</p>
            </div>
          ))}
        </div>
      </section>
    </HavenShell>
  );
};

export default Terms;
