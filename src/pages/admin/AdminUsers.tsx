import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, Shield, Pencil } from "lucide-react";

interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "editor" | null;
  role_id: string | null;
}

const AdminUsers = () => {
  const { role, user: currentUser } = useAuth();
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
    return <div className="text-muted-foreground">Nuk keni akses.</div>;
  }
    const { data: roles } = await supabase.from("user_roles").select("*");
    const { data: profiles } = await supabase.from("profiles").select("*");

    if (!roles) { setLoading(false); return; }

    const userList: UserWithRole[] = roles.map((r) => {
      const profile = profiles?.find((p) => p.user_id === r.user_id);
      return {
        id: r.user_id,
        email: "", // We'll display user_id since we can't access auth.users directly
        full_name: profile?.full_name ?? null,
        role: r.role,
        role_id: r.id,
      };
    });

    setUsers(userList);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);

    // Note: Creating auth users from client-side requires an edge function for production
    // For now, users should be created via Supabase dashboard and roles assigned here
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: newUser.email,
      password: newUser.password,
      options: { data: { full_name: newUser.full_name } },
    });

    if (authError || !authData.user) {
      toast.error(authError?.message || "Gabim gjatë krijimit");
      setAdding(false);
      return;
    }

    const { error: roleError } = await supabase.from("user_roles").insert({
      user_id: authData.user.id,
      role: newUser.role,
    });

    if (roleError) toast.error(roleError.message);
    else {
      toast.success("Përdoruesi u shtua!");
      setShowAdd(false);
      setNewUser({ email: "", password: "", full_name: "", role: "editor" });
      fetchUsers();
    }
    setAdding(false);
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm("Jeni i sigurt?")) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", roleId);
    if (error) toast.error(error.message);
    else { toast.success("Roli u hoq!"); fetchUsers(); }
  };

  if (loading) return <div className="text-muted-foreground">Duke ngarkuar...</div>;

  const inputClass = "w-full h-10 px-3 rounded-lg bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Përdoruesit</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="h-9 px-4 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Shto Përdorues
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddUser} className="bg-card border border-border rounded-xl p-5 mb-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-foreground">Përdorues i Ri</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Emri</label>
              <input required value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Email</label>
              <input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Fjalëkalimi</label>
              <input required type="password" minLength={6} value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Roli</label>
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as "admin" | "editor" })} className={inputClass}>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={adding}
            className="h-9 px-6 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50">
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Krijo
          </button>
        </form>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-muted-foreground font-medium">Emri</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">ID</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Roli</th>
              <th className="px-4 py-3 text-muted-foreground font-medium">Veprime</th>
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
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Nuk ka përdorues me role.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
