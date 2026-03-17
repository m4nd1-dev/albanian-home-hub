import { Link, useNavigate } from "react-router-dom";
import "../pages/haven-home.css";

type ActiveNav = "home" | "listings" | "contact";

interface HavenShellProps {
  children: React.ReactNode;
  activeNav?: ActiveNav;
}

const HavenShell = ({ children, activeNav }: HavenShellProps) => {
  const navigate = useNavigate();

  return (
    <div className="haven-home">
      <nav className="haven-nav">
        <Link to="/" className="nav-logo">
          HA<span>V</span>EN
        </Link>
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
