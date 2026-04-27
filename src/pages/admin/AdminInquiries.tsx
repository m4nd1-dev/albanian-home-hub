import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Phone, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Tables } from "@/integrations/supabase/types";

type InquiryStatus = "new" | "read" | "contacted" | "resolved";

type Inquiry = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  source: string;
  property_id: string | null;
  status: InquiryStatus;
  properties?: Pick<Tables<"properties">, "title"> | null;
};

const statusOptions: InquiryStatus[] = ["new", "read", "contacted", "resolved"];

const statusLabelKeys: Record<InquiryStatus, "inquiry_status_new" | "inquiry_status_read" | "inquiry_status_contacted" | "inquiry_status_resolved"> = {
  new: "inquiry_status_new",
  read: "inquiry_status_read",
  contacted: "inquiry_status_contacted",
  resolved: "inquiry_status_resolved",
};

const AdminInquiries = () => {
  const { t } = useLanguage();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchInquiries = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contact_submissions")
      .select("id, created_at, name, email, phone, message, source, property_id, status, properties(title)")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      setInquiries([]);
    } else {
      setInquiries((data ?? []) as Inquiry[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const filtered = useMemo(
    () => inquiries.filter((inquiry) => statusFilter === "all" || inquiry.status === statusFilter),
    [inquiries, statusFilter]
  );

  const updateStatus = async (id: string, status: InquiryStatus) => {
    setSavingId(id);
    const { error } = await supabase.from("contact_submissions").update({ status }).eq("id", id);
    setSavingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    setInquiries((prev) => prev.map((inquiry) => inquiry.id === id ? { ...inquiry, status } : inquiry));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto pb-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">{t("admin_inquiries")}</h1>
            <p className="text-sm text-muted-foreground">{t("inquiries_subtitle")}</p>
          </div>
        </div>
        <Button variant="outline" onClick={fetchInquiries} disabled={loading}>
          <RefreshCcw className="w-4 h-4 mr-2" />
          {t("refresh")}
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl p-3 flex flex-wrap gap-2">
        <Button variant={statusFilter === "all" ? "default" : "ghost"} size="sm" onClick={() => setStatusFilter("all")}>
          {t("filter_all")} ({inquiries.length})
        </Button>
        {statusOptions.map((status) => (
          <Button key={status} variant={statusFilter === status ? "default" : "ghost"} size="sm" onClick={() => setStatusFilter(status)}>
            {t(statusLabelKeys[status])} ({inquiries.filter((inquiry) => inquiry.status === status).length})
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
          {t("inquiries_empty")}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inquiry) => (
            <article key={inquiry.id} className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-foreground">{inquiry.name}</h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                      {inquiry.source === "property_inquiry" ? t("inquiry_property") : t("inquiry_contact")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(inquiry.created_at).toLocaleString()} {inquiry.properties?.title ? `- ${inquiry.properties.title}` : ""}
                  </p>
                </div>
                <Select value={inquiry.status} onValueChange={(value) => updateStatus(inquiry.id, value as InquiryStatus)} disabled={savingId === inquiry.id}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>{t(statusLabelKeys[status])}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <p className="text-sm text-foreground whitespace-pre-wrap">{inquiry.message}</p>

              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <a href={`mailto:${inquiry.email}`} className="inline-flex items-center gap-1.5 hover:text-accent">
                  <Mail className="w-4 h-4" /> {inquiry.email}
                </a>
                {inquiry.phone && (
                  <a href={`tel:${inquiry.phone}`} className="inline-flex items-center gap-1.5 hover:text-accent">
                    <Phone className="w-4 h-4" /> {inquiry.phone}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default AdminInquiries;
