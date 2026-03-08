import { Building2, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => (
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
            Gjeni shtëpinë tuaj të ëndrrave në Shqipëri. Apartamente dhe shtëpi me çmimet më të mira.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold mb-4 uppercase tracking-wider">Navigimi</h4>
          <div className="flex flex-col gap-2">
            <Link to="/" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">Kryefaqja</Link>
            <Link to="/properties" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">Pronat</Link>
            <Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">Kontakt</Link>
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold mb-4 uppercase tracking-wider">Kontakti</h4>
          <div className="flex flex-col gap-3 text-sm text-primary-foreground/70">
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-accent" /> Tiranë, Shqipëri</span>
            <span className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent" /> +355 69 XXX XXXX</span>
            <span className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent" /> info@apro.al</span>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 mt-10 pt-6 text-center text-xs text-primary-foreground/50">
        © 2026 Apro Real Estate. Të gjitha të drejtat e rezervuara.
      </div>
    </div>
  </footer>
);

export default Footer;
