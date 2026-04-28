import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = () => {
  const location = useLocation();
  const isHavenPage =
    location.pathname === "/" ||
    location.pathname === "/contact" ||
    location.pathname === "/privacy" ||
    location.pathname === "/terms" ||
    location.pathname.startsWith("/properties") ||
    location.pathname.startsWith("/property");

  return (
    <div className="min-h-screen flex flex-col">
      {!isHavenPage && <Navbar />}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isHavenPage && <Footer />}
    </div>
  );
};

export default Layout;
