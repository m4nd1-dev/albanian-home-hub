import { useLocation, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import HavenShell from "@/components/HavenShell";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <HavenShell>
      <Helmet>
        <title>{t("meta_not_found_title")}</title>
      </Helmet>
      <section className="not-found-section">
        <div className="not-found-eyebrow">{t("not_found_eyebrow")}</div>
        <h1 className="not-found-title">404</h1>
        <p className="not-found-message">{t("not_found_title")}</p>
        <Link to="/" className="not-found-cta">
          {t("not_found_link")}
        </Link>
      </section>
    </HavenShell>
  );
};

export default NotFound;
