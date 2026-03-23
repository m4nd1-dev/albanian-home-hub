import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../pages/haven-home.css";

type ActiveNav = "home" | "listings" | "contact";

interface HavenShellProps {
  children: React.ReactNode;
  activeNav?: ActiveNav;
}

const HavenShell = ({ children, activeNav }: HavenShellProps) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
          HA<span>V</span>EN
        </Link>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="nav-hamburger"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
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
              Home
            </Link>
          </li>
          <li>
            <Link to="/properties" className={activeNav === "listings" ? "active" : ""}>
              Listings
            </Link>
          </li>
          <li>
            <Link to="/contact" className={activeNav === "contact" ? "active" : ""}>
              Contact
            </Link>
          </li>
        </ul>

        <Link to="/contact" className="nav-cta">
          Book a Viewing
        </Link>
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
            <button type="button" className="nav-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
              <span aria-hidden>×</span>
            </button>

            <div className="nav-mobile-items">
              <button type="button" className="nav-mobile-item" onClick={() => go("/")}>
                Home
              </button>
              <button type="button" className="nav-mobile-item" onClick={() => go("/properties")}>
                Listings
              </button>
              <button type="button" className="nav-mobile-item" onClick={() => go("/contact")}>
                Contact
              </button>
              <button type="button" className="nav-mobile-item nav-mobile-cta" onClick={() => go("/contact")}>
                Book a Viewing
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="haven-footer">
        <div className="footer-top">
          <div>
            <span className="footer-logo">
              HA<span>V</span>EN
            </span>
            <p className="footer-tagline">
              Exceptional properties for exceptional people. Est. 1998. Trusted by discerning buyers worldwide.
            </p>
          </div>
          <div className="footer-col">
            <h4>Discover</h4>
            <ul>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  Buy a Home
                </button>
              </li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  Rent a Home
                </button>
              </li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/properties")}>
                  New Developments
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><span>About Haven</span></li>
              <li><span>Our Advisors</span></li>
              <li><span>Careers</span></li>
              <li>
                <button type="button" className="bg-transparent border-0 p-0 text-left" onClick={() => navigate("/contact")}>
                  Contact
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><span>Instagram</span></li>
              <li><span>LinkedIn</span></li>
              <li><span>Newsletter</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Haven Real Estate. All rights reserved.</span>
          <span>Privacy · Terms</span>
        </div>
      </footer>
    </div>
  );
};

export default HavenShell;
