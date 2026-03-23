import { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import HavenShell from "@/components/HavenShell";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

type Listing = {
  id: number;
  name: string;
  location: string;
  beds: number;
  baths: number;
  sqft: string;
  badge?: string;
  badgeClass?: string;
  swatch: string;
  priceLabel: string;
};

const FEATURED_LISTINGS: Listing[] = [
  {
    id: 1,
    name: "The Meridian Penthouse",
    location: "Upper East Side, New York",
    beds: 4,
    baths: 4,
    sqft: "3,200",
    badge: "New",
    badgeClass: "",
    swatch: "swatch-1",
    priceLabel: "$6,800,000",
  },
  {
    id: 2,
    name: "Cedar Heights Villa",
    location: "Malibu, California",
    beds: 5,
    baths: 5,
    sqft: "4,800",
    badge: "Exclusive",
    badgeClass: "exclusive",
    swatch: "swatch-2",
    priceLabel: "$4,200,000",
  },
  {
    id: 3,
    name: "Lakeside Retreat",
    location: "Lake Geneva, Illinois",
    beds: 3,
    baths: 3,
    sqft: "2,600",
    swatch: "swatch-3",
    priceLabel: "$2,100,000",
  },
];

const Index = () => {
  const navigate = useNavigate();
  useScrollReveal(".haven-home");

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate("/properties");
  };

  return (
    <HavenShell activeNav="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <div className="eyebrow">Exceptional Properties</div>
          <h1 className="hero-title">
            Find Your
            <br />
            <em>Perfect</em>
            <br />
            Haven
          </h1>
          <p className="hero-sub">
            Curated homes of distinction across the most sought-after addresses. Where architecture meets aspiration.
          </p>
          <form className="search-bar" onSubmit={handleHeroSearch}>
            <input className="search-input" type="text" placeholder="City, neighborhood, or keyword…" />
            <div className="sdiv" />
            <select className="search-select">
              <option value="">All Types</option>
              <option>Buy</option>
              <option>Rent</option>
            </select>
            <div className="sdiv" />
            <select className="search-select">
              <option value="">Any Price</option>
              <option value="1000000">Under $1M</option>
              <option value="3000000">Under $3M</option>
              <option value="5000000">Under $5M</option>
            </select>
            <button type="submit" className="search-btn">
              ⌕
            </button>
          </form>
          <div className="hero-stats">
            <div>
              <span className="stat-num">{FEATURED_LISTINGS.length}</span>
              <span className="stat-label">Active Listings</span>
            </div>
            <div>
              <span className="stat-num">98%</span>
              <span className="stat-label">Client Satisfaction</span>
            </div>
            <div>
              <span className="stat-num">$2.4B</span>
              <span className="stat-label">Properties Sold</span>
            </div>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-illustration">
            <svg className="house-svg" viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="40" y="150" width="320" height="160" fill="white" />
              <polygon points="30,160 200,40 370,160" fill="white" />
              <rect x="160" y="220" width="80" height="90" fill="#1a1710" />
              <rect x="60" y="180" width="60" height="50" fill="#1a1710" opacity=".6" />
              <rect x="280" y="180" width="60" height="50" fill="#1a1710" opacity=".6" />
              <rect x="60" y="246" width="60" height="64" fill="#1a1710" opacity=".4" />
              <rect x="280" y="246" width="60" height="64" fill="#1a1710" opacity=".4" />
            </svg>
          </div>
          <div className="hero-card">
            <div className="hc-label">Featured</div>
            <div className="hc-name">Ashwood Manor</div>
            <div className="hc-price">
              <strong>$4,250,000</strong> · 5 bed · 6 bath
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee-wrap">
        <div className="marquee-track">
          <span className="marquee-item">Penthouse Suites</span>
          <span className="marquee-item">Waterfront Estates</span>
          <span className="marquee-item">Historic Townhouses</span>
          <span className="marquee-item">Modern Villas</span>
          <span className="marquee-item">Country Retreats</span>
          <span className="marquee-item">Urban Lofts</span>
          <span className="marquee-item">Private Islands</span>
          <span className="marquee-item">Penthouse Suites</span>
          <span className="marquee-item">Waterfront Estates</span>
          <span className="marquee-item">Historic Townhouses</span>
          <span className="marquee-item">Modern Villas</span>
          <span className="marquee-item">Country Retreats</span>
          <span className="marquee-item">Urban Lofts</span>
          <span className="marquee-item">Private Islands</span>
        </div>
      </div>

      {/* FEATURED LISTINGS */}
      <section className="section haven-reveal">
        <div className="section-hdr">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              Our Selection
            </div>
            <h2 className="section-title">
              Featured
              <br />
              <em>Properties</em>
            </h2>
          </div>
          <button className="see-all" type="button" onClick={() => navigate("/properties")}>
            View all listings
          </button>
        </div>

        <div className="prop-grid">
          {FEATURED_LISTINGS.map((p) => (
            <article key={p.id} className="prop-card">
              <div className="prop-img">
                <div className={`prop-thumb ${p.swatch}`} />
                {p.badge && <div className={`prop-badge ${p.badgeClass || ""}`}>{p.badge}</div>}
              </div>
              <div className="prop-name">{p.name}</div>
              <div className="prop-loc">📍 {p.location}</div>
              <div className="prop-details">
                <span className="prop-detail">🛏 {p.beds} Beds</span>
                <span className="prop-detail">🛁 {p.baths} Baths</span>
                <span className="prop-detail">📐 {p.sqft} ft²</span>
                <span className="prop-price">{p.priceLabel}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section haven-reveal">
        <div className="eyebrow" style={{ marginBottom: 14 }}>
          The Process
        </div>
        <h2 className="section-title">
          Seamless from
          <br />
          <em>Search to Keys</em>
        </h2>
        <div className="steps">
          <div className="step">
            <div className="step-num">01</div>
            <div className="step-title">Tell Us Your Vision</div>
            <p className="step-desc">
              Share your lifestyle and requirements. Our advisors craft a bespoke search tailored to you.
            </p>
          </div>
          <div className="step">
            <div className="step-num">02</div>
            <div className="step-title">Curated Selection</div>
            <p className="step-desc">
              We present only properties that truly match your criteria — no noise, no wasted time.
            </p>
          </div>
          <div className="step">
            <div className="step-num">03</div>
            <div className="step-title">Private Viewings</div>
            <p className="step-desc">
              Experience each property at your own pace with a dedicated advisor by your side.
            </p>
          </div>
          <div className="step">
            <div className="step-num">04</div>
            <div className="step-title">Seamless Close</div>
            <p className="step-desc">
              From offer to keys, our team handles every detail so you can focus on what matters.
            </p>
          </div>
        </div>
      </section>
    </HavenShell>
  );
};

export default Index;
