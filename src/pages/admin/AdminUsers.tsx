import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, Shield, Pencil } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "editor" | null;
  role_id: string | null;
}

const AdminUsers = () => {
  const { role, user: currentUser } = useAuth();
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ email: "", password: "", full_name: "", role: "editor" as "admin" | "editor" });
  const [adding, setAdding] = useState(false);

  const fetchUsers = async () => {
    const { data: roles } = await supabase.from("user_roles").select("*");
    const { data: profiles } = await supabase.from("profiles").select("*");

    if (!roles) { setLoading(false); return; }

    const userList: UserWithRole[] = roles.map((r) => {
      const profile = profiles?.find((p) => p.user_id === r.user_id);
      return {
        id: r.user_id,
        email: "",
        full_name: profile?.full_name ?? null,
        role: r.role,
        role_id: r.id,
      };
    });

    setUsers(userList);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  if (role !== "admin") {
    return <div className="text-muted-foreground">{t("admin_no_access")}</div>;
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);

    const { data, error } = await supabase.functions.invoke("admin-create-user", {
      body: {
        email: newUser.email,
        password: newUser.password,
        full_name: newUser.full_name,
        role: newUser.role,
      },
    });

    if (error || data?.error) {
      toast.error(data?.error || error?.message || t("admin_create_error"));
    } else {
      toast.success(t("admin_user_added"));
      setShowAdd(false);
      setNewUser({ email: "", password: "", full_name: "", role: "editor" });
      fetchUsers();
    }
    setAdding(false);
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm(t("admin_confirm_remove"))) return;
    const { data, error } = await supabase.functions.invoke("admin-delete-user", {
      body: { role_id: roleId },
    });
    if (error || data?.error) toast.error(data?.error ?? error?.message ?? t("admin_create_error"));
    else { toast.success(t("admin_role_removed")); fetchUsers(); }
  };

  if (loading)
    return (
      <div className="max-w-3xl mx-auto pb-8 space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>

        {/* Desktop table skeleton */}
        <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-28" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
                <th className="px-4 py-3">
                  <Skeleton className="h-4 w-28" />
                </th>
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3].map((row) => (
                <tr key={row} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-40" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards skeleton */}
        <div className="md:hidden space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between gap-3 mb-1">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-40 mb-2" />
              <Skeleton className="h-10 w-10 rounded-lg ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );

  const inputClass = "w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="max-w-3xl mx-auto pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">{t("admin_users")}</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="h-10 px-5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" /> {t("admin_add_user")}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddUser} className="bg-card border border-border rounded-xl p-5 mb-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">{t("admin_new_user")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("admin_name")}</label>
              <input required value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("form_email")}</label>
              <input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("admin_password")}</label>
              <input required type="password" minLength={6} value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t("admin_role")}</label>
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as "admin" | "editor" })} className={inputClass}>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={adding}
            className="h-10 px-6 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50">
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {t("admin_create")}
          </button>
        </form>
      )}

      {/* Desktop table */}
      <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_name")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_id_col")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_role")}</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">{t("admin_actions_col")}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.role_id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground font-medium">{u.full_name || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{u.id.slice(0, 8)}...</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 w-fit ${
                    u.role === "admin" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
                  }`}>
                    {u.role === "admin" ? <Shield className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
                    {u.role === "admin" ? "Admin" : "Editor"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {u.id !== currentUser?.id && u.role_id && (
                    <button onClick={() => handleDeleteRole(u.role_id!)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">{t("admin_no_users")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {users.map((u) => (
          <div key={u.role_id} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-start justify-between gap-3 mb-1">
              <div className="text-foreground font-medium text-sm">{u.full_name || "—"}</div>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${
                u.role === "admin" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
              }`}>
                {u.role === "admin" ? <Shield className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
                {u.role === "admin" ? "Admin" : "Editor"}
              </span>
            </div>
            <div className="text-xs text-muted-foreground font-mono mb-2">{u.id.slice(0, 8)}...</div>
            <div className="flex items-center justify-end">
              {u.id !== currentUser?.id && u.role_id && (
                <button onClick={() => handleDeleteRole(u.role_id!)} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground">
            {t("admin_no_users")}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
