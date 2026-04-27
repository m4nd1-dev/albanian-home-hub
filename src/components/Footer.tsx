import { Building2, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/hooks/use-site-settings";

const Footer = () => {
  const { t } = useLanguage();
  const { data: siteSettings } = useSiteSettings();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Building2 className="w-4 h-4 text-accent-foreground" />
              </div>
              <span className="font-display text-lg font-bold">Apro<span className="text-accent">.</span></span>
            </div>
            <p className="text-sm text-primary-foreground/70 max-w-xs">
              {t("footer_desc")}
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold mb-4 uppercase tracking-wider">{t("footer_navigation")}</h4>
            <div className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">{t("nav_home")}</Link>
              <Link to="/properties" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">{t("nav_properties")}</Link>
              <Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">{t("nav_contact")}</Link>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold mb-4 uppercase tracking-wider">{t("footer_contact")}</h4>
            <div className="flex flex-col gap-3 text-sm text-primary-foreground/70">
              {siteSettings?.address && (
                <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-accent" /> {siteSettings.address}</span>
              )}
              {siteSettings?.contact_phone && (
                <span className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent" /> {siteSettings.contact_phone}</span>
              )}
              {siteSettings?.contact_email && (
                <span className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent" /> {siteSettings.contact_email}</span>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 mt-10 pt-6 text-center text-xs text-primary-foreground/50">
          © 2026 Apro Real Estate. {t("footer_rights")}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
