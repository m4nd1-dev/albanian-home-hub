import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Save, Trash2, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

type AppRole = "admin" | "editor";

type AdminUser = {
  role_id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
  full_name: string;
};

const AdminUsers = () => {
  const { role } = useAuth();
  const { t } = useLanguage();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({ email: "", password: "", full_name: "", role: "editor" as AppRole });
  const [creating, setCreating] = useState(false);

  const isAdmin = role === "admin";

  const fetchUsers = async () => {
    setLoading(true);
    const { data: roleRows, error } = await supabase
      .from("user_roles")
      .select("id, user_id, role, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    const userIds = (roleRows ?? []).map((row) => row.user_id);
    const { data: profiles } = userIds.length
      ? await supabase.from("profiles").select("user_id, full_name").in("user_id", userIds)
      : { data: [] };
    const names = new Map((profiles ?? []).map((profile) => [profile.user_id, profile.full_name ?? ""]));

    setUsers(
      (roleRows ?? []).map((row) => ({
        role_id: row.id,
        user_id: row.user_id,
        role: row.role,
        created_at: row.created_at,
        full_name: names.get(row.user_id) ?? "",
      })),
    );
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const stats = useMemo(
    () => ({
      admins: users.filter((user) => user.role === "admin").length,
      editors: users.filter((user) => user.role === "editor").length,
    }),
    [users],
  );

  const createUser = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    setCreating(true);
    const { data, error } = await supabase.functions.invoke("admin-create-user", {
      body: newUser,
    });
    setCreating(false);
    if (error || data?.error) {
      toast.error(data?.error ?? error?.message ?? t("admin_create_error"));
      return;
    }
    toast.success(t("admin_user_added"));
    setNewUser({ email: "", password: "", full_name: "", role: "editor" });
    fetchUsers();
  };

  const updateUser = async (user: AdminUser) => {
    if (!isAdmin) return;
    setSavingId(user.user_id);
    const { data, error } = await supabase.functions.invoke("admin-update-user", {
      body: { user_id: user.user_id, role: user.role, full_name: user.full_name },
    });
    setSavingId(null);
    if (error || data?.error) {
      toast.error(data?.error ?? error?.message ?? t("form_error"));
      return;
    }
    toast.success(t("settings_saved"));
    fetchUsers();
  };

  const removeUser = async (user: AdminUser) => {
    if (!isAdmin || !window.confirm(t("admin_confirm_remove"))) return;
    if (user.role === "admin" && stats.admins <= 1) {
      toast.error(t("admin_cannot_remove_last_admin"));
      return;
    }
    setSavingId(user.user_id);
    const { data, error } = await supabase.functions.invoke("admin-delete-user", {
      body: { role_id: user.role_id },
    });
    setSavingId(null);
    if (error || data?.error) {
      toast.error(data?.error ?? error?.message ?? t("form_error"));
      return;
    }
    toast.success(t("admin_role_removed"));
    fetchUsers();
  };

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">{t("admin_no_access")}</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto pb-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <UserRound className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">{t("admin_users")}</h1>
          <p className="text-sm text-muted-foreground">
            {users.length} {t("admin_users_total")} · {stats.admins} {t("admin_role_admin")} · {stats.editors} {t("admin_role_editor")}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("admin_add_user")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createUser} className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="space-y-1.5 md:col-span-1">
              <Label>{t("admin_name")}</Label>
              <Input value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <Label>{t("form_email")}</Label>
              <Input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <Label>{t("admin_password")}</Label>
              <Input required minLength={6} type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>{t("admin_role")}</Label>
              <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value as AppRole })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="editor">{t("admin_role_editor")}</SelectItem>
                  <SelectItem value="admin">{t("admin_role_admin")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Plus className="w-4 h-4 mr-1.5" />}
                {t("admin_create")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 space-y-3">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">{t("admin_no_users")}</div>
          ) : (
            <div className="divide-y divide-border">
              {users.map((user) => (
                <div key={user.role_id} className="grid grid-cols-1 md:grid-cols-[1fr_220px_auto] gap-3 p-4 items-end">
                  <div className="space-y-1.5">
                    <Label>{t("admin_name")}</Label>
                    <Input value={user.full_name} onChange={(e) => setUsers((prev) => prev.map((item) => item.role_id === user.role_id ? { ...item, full_name: e.target.value } : item))} />
                    <p className="text-xs text-muted-foreground">{user.user_id}</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>{t("admin_role")}</Label>
                    <Select value={user.role} onValueChange={(value) => setUsers((prev) => prev.map((item) => item.role_id === user.role_id ? { ...item, role: value as AppRole } : item))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="editor">{t("admin_role_editor")}</SelectItem>
                        <SelectItem value="admin">{t("admin_role_admin")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => updateUser(user)} disabled={savingId === user.user_id}>
                      {savingId === user.user_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    </Button>
                    <Button type="button" variant="destructive" onClick={() => removeUser(user)} disabled={savingId === user.user_id}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AdminUsers;
