import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Building2, Home, List, FolderTree, LogOut, Settings, Menu, X, Users, Inbox } from "lucide-react";

const AdminLayout = () => {
  const { signOut, user } = useAuth();
  const location = useLocation();
  const { t, locale, setLocale } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: "/admin", label: t("admin_dashboard"), icon: Home, end: true },
    { to: "/admin/properties", label: t("admin_properties"), icon: List },
    { to: "/admin/inquiries", label: t("admin_inquiries"), icon: Inbox },
    { to: "/admin/categories", label: t("admin_categories"), icon: FolderTree },
    { to: "/admin/users", label: t("admin_users"), icon: Users },
    { to: "/admin/settings", label: t("admin_settings"), icon: Settings },
  ];

  const isActive = (path: string, end?: boolean) =>
    end ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile header */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center gap-3 p-3 bg-card border-b border-border md:hidden">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-muted">
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-navy flex items-center justify-center">
            <Building2 className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-display text-base font-bold text-foreground">
            Apro<span className="text-accent">.</span> Admin
          </span>
        </Link>
        <div className="ml-auto inline-flex rounded-md border border-border overflow-hidden" role="group" aria-label={t("nav_language")}>
          <button
            type="button"
            className={`px-2 py-1 text-[11px] font-medium ${locale === "sq" ? "bg-accent text-accent-foreground" : "bg-transparent text-muted-foreground"}`}
            onClick={() => setLocale("sq")}
            aria-pressed={locale === "sq"}
          >
            SQ
          </button>
          <button
            type="button"
            className={`px-2 py-1 text-[11px] font-medium border-l border-border ${locale === "en" ? "bg-accent text-accent-foreground" : "bg-transparent text-muted-foreground"}`}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
          >
            EN
          </button>
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-card border-r border-border flex flex-col shrink-0 transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-border">
          <Link to="/admin" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <div className="w-8 h-8 rounded-lg bg-gradient-navy flex items-center justify-center">
              <Building2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold text-foreground">
              Apro<span className="text-accent">.</span> Admin
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.to, item.end);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-accent/10 text-accent" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="mb-2 px-3">
            <div className="inline-flex rounded-md border border-border overflow-hidden" role="group" aria-label={t("nav_language")}>
              <button
                type="button"
                className={`px-2.5 py-1 text-[11px] font-medium ${locale === "sq" ? "bg-accent text-accent-foreground" : "bg-transparent text-muted-foreground hover:bg-muted"}`}
                onClick={() => setLocale("sq")}
                aria-pressed={locale === "sq"}
              >
                SQ
              </button>
              <button
                type="button"
                className={`px-2.5 py-1 text-[11px] font-medium border-l border-border ${locale === "en" ? "bg-accent text-accent-foreground" : "bg-transparent text-muted-foreground hover:bg-muted"}`}
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
              >
                EN
              </button>
            </div>
          </div>
          <div className="text-xs text-muted-foreground mb-2 px-3 truncate">{user?.email}</div>
          <button
            onClick={signOut}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted w-full transition-colors"
          >
            <LogOut className="w-4 h-4" /> {t("admin_logout")}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-auto pt-16 md:pt-6">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
