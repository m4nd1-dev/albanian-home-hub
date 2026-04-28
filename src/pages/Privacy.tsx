import { Helmet } from "react-helmet-async";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useLanguage } from "@/contexts/LanguageContext";

const Privacy = () => {
  const { t } = useLanguage();
  useScrollReveal(".haven-home");

  return (
    <HavenShell>
      <Helmet>
        <title>{t("meta_privacy_title")}</title>
        <meta name="description" content={t("meta_privacy_description")} />
      </Helmet>

      <section className="section haven-reveal" style={{ maxWidth: 720, margin: "0 auto" }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>{t("privacy_eyebrow")}</div>
        <h1 className="section-title"><em>{t("privacy_title")}</em></h1>
        <p style={{ marginTop: 8, color: "var(--warm-gray)", fontSize: 13, letterSpacing: "0.04em" }}>
          {t("privacy_last_updated")}
        </p>

        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 36, lineHeight: 1.8, color: "var(--charcoal)" }}>
          <div>
            <h3 className="detail-subtitle">{t("privacy_overview_title")}</h3>
            <p>
              {t("privacy_overview_body")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_collect_title")}</h3>
            <p>
              <strong>{t("privacy_collect_label")}</strong> {t("privacy_collect_body")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_retention_title")}</h3>
            <p>
              {t("privacy_retention_body")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_storage_title")}</h3>
            <p>
              {t("privacy_storage_intro")}
            </p>
            <ul style={{ marginTop: 8, paddingLeft: 24 }}>
              <li><strong>{t("privacy_storage_item_auth_label")}</strong> - {t("privacy_storage_item_auth_body")}</li>
              <li><strong>{t("privacy_storage_item_lang_label")}</strong> - {t("privacy_storage_item_lang_body")}</li>
            </ul>
            <p style={{ marginTop: 8 }}>
              {t("privacy_storage_note")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_analytics_title")}</h3>
            <p>
              {t("privacy_analytics_prefix")} <a href="https://plausible.io" target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)", textDecoration: "underline" }}>Plausible Analytics</a>,
              {" "}{t("privacy_analytics_body")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_third_party_title")}</h3>
            <p>
              {t("privacy_third_party_intro")}
            </p>
            <ul style={{ marginTop: 8, paddingLeft: 24 }}>
              <li><strong>Supabase</strong> - {t("privacy_third_party_supabase")}</li>
              <li><strong>Google Fonts</strong> - {t("privacy_third_party_fonts")}</li>
              <li><strong>Google Maps</strong> - {t("privacy_third_party_maps")}</li>
              <li><strong>Plausible</strong> - {t("privacy_third_party_plausible")}</li>
            </ul>
            <p style={{ marginTop: 8 }}>
              {t("privacy_third_party_note")}
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_rights_title")}</h3>
            <p>
              {t("privacy_rights_body_1")}{" "}
              <a href="/contact" style={{ color: "var(--gold)", textDecoration: "underline" }}>{t("privacy_rights_contact_link")}</a>.
            </p>
          </div>

          <div>
            <h3 className="detail-subtitle">{t("privacy_changes_title")}</h3>
            <p>
              {t("privacy_changes_body")}
            </p>
          </div>
        </div>
      </section>
    </HavenShell>
  );
};

export default Privacy;
