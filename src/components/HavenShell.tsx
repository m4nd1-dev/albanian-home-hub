import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../pages/haven-home.css";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/hooks/use-site-settings";

type ActiveNav = "home" | "listings" | "contact";

interface HavenShellProps {
  children: React.ReactNode;
  activeNav?: ActiveNav;
}

const HavenShell = ({ children, activeNav }: HavenShellProps) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, locale, setLocale } = useLanguage();
  const { data: site } = useSiteSettings();
  const siteName = site?.site_name || "Haven";
  const logo = siteName.toLowerCase() === "haven" ? (
    <>HA<span>V</span>EN</>
  ) : (
    siteName
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    // Prevent background scrolling while the fullscreen menu is open.
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const go = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <div className="haven-home">
      <nav className="haven-nav">
        <Link to="/" className="nav-logo">
          {logo}
        </Link>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="nav-hamburger"
          aria-label={mobileMenuOpen ? t("nav_close_menu") : t("nav_open_menu")}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          <span className="nav-hamburger-line" />
          <span className="nav-hamburger-line" />
          <span className="nav-hamburger-line" />
        </button>

        <ul className="nav-links">
          <li>
            <Link to="/" className={activeNav === "home" ? "active" : ""}>
              {t("nav_home")}
            </Link>
          </li>
          <li>
            <Link to="/properties" className={activeNav === "listings" ? "active" : ""}>
              {t("nav_properties")}
            </Link>
          </li>
          <li>
            <Link to="/contact" className={activeNav === "contact" ? "active" : ""}>
              {t("nav_contact")}
            </Link>
          </li>
        </ul>

        <div className="nav-actions">
          <Link to="/contact" className="nav-cta">
            {t("nav_book_viewing")}
          </Link>
          <div className="nav-locale" role="group" aria-label={t("nav_language")}>
            <button
              type="button"
              className={`nav-locale-btn ${locale === "sq" ? "active" : ""}`}
              onClick={() => setLocale("sq")}
              aria-pressed={locale === "sq"}
            >
              SQ
            </button>
            <button
              type="button"
              className={`nav-locale-btn ${locale === "en" ? "active" : ""}`}
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
            >
              EN
            </button>
          </div>
        </div>
      </nav>

      {children}

      {/* Mobile fullscreen menu */}
      {mobileMenuOpen && (
        <div
          className="nav-mobile-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="nav-mobile-panel" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="nav-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label={t("nav_close_menu")}>
              <span aria-hidden>×</span>
            </button>

            <div className="nav-mobile-items">
              <button type="button" className="nav-mobile-item" onClick={() => go("/")}>
                {t("nav_home")}
              </button>
              <button type="button" className="nav-mobile-item" onClick={() => go("/properties")}>
                {t("nav_properties")}
              </button>
              <button type="button" className="nav-mobile-item" onClick={() => go("/contact")}>
                {t("nav_contact")}
              </button>
              <button type="button" className="nav-mobile-item nav-mobile-cta" onClick={() => go("/contact")}>
                {t("nav_book_viewing")}
              </button>
              <div className="nav-mobile-locale" role="group" aria-label={t("nav_language")}>
                <button
                  type="button"
                  className={`nav-mobile-item nav-mobile-locale-btn ${locale === "sq" ? "active" : ""}`}
                  onClick={() => setLocale("sq")}
                  aria-pressed={locale === "sq"}
                >
                  SQ
                </button>
                <button
                  type="button"
                  className={`nav-mobile-item nav-mobile-locale-btn ${locale === "en" ? "active" : ""}`}
                  onClick={() => setLocale("en")}
                  aria-pressed={locale === "en"}
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="haven-footer">
        <div className="footer-top">
          <div>
            <span className="footer-logo">
              {logo}
            </span>
            <p className="footer-tagline">
              {t("footer_tagline_haven")}
            </p>
          </div>
          <div className="footer-col">
            <h4>{t("footer_discover")}</h4>
            <ul>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  {t("footer_buy_home")}
                </button>
              </li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  {t("footer_rent_home")}
                </button>
              </li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  {t("footer_new_developments")}
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>{t("footer_company")}</h4>
            <ul>
              <li><span>{t("footer_about_haven")}</span></li>
              <li><span>{t("footer_our_advisors")}</span></li>
              <li><span>{t("footer_careers")}</span></li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/contact")}>
                  {t("nav_contact")}
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>{t("footer_connect")}</h4>
            <ul>
              {site?.instagram_url && (
                <li><a href={site.instagram_url} target="_blank" rel="noopener noreferrer">{t("footer_instagram")}</a></li>
              )}
              {site?.linkedin_url && (
                <li><a href={site.linkedin_url} target="_blank" rel="noopener noreferrer">{t("footer_linkedin")}</a></li>
              )}
              {site?.facebook_url && (
                <li><a href={site.facebook_url} target="_blank" rel="noopener noreferrer">Facebook</a></li>
              )}
              {site?.contact_email && (
                <li><a href={`mailto:${site.contact_email}`}>{site.contact_email}</a></li>
              )}
              {site?.contact_phone && (
                <li><a href={`tel:${site.contact_phone.replace(/\s/g, "")}`}>{site.contact_phone}</a></li>
              )}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t("footer_rights_haven")}</span>
          <span>
            <button type="button" className="bg-transparent border-0 p-0" style={{ cursor: "pointer", color: "inherit" }} onClick={() => navigate("/privacy")}>{t("footer_privacy")}</button>
            {" · "}
            <button type="button" className="bg-transparent border-0 p-0" style={{ cursor: "pointer", color: "inherit" }} onClick={() => navigate("/terms")}>{t("footer_terms")}</button>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default HavenShell;
