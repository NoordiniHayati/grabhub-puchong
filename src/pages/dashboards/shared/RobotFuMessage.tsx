import { useEffect, useMemo, useState } from "react";
import { Bot, MessageCircle, Search, Inbox, CheckCheck, FileText, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCustomers } from "@/hooks/useCustomers";
import { supabase } from "@/lib/supabase";
import { Customer, statusBadgeClass } from "@/lib/customers";
import { WhatsAppTemplateDialog } from "@/components/admin/WhatsAppTemplateDialog";
import { WHATSAPP_TEMPLATES, WhatsappTemplateKey, buildWhatsappMessage } from "@/lib/whatsappTemplates";

type Tab = "new" | "messaged" | "templates";

const regTime = (c: Customer) => new Date(c.registration_date ?? c.created_at ?? 0).getTime();
const fmt = (d?: string | null) =>
  d ? new Date(d).toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" }) : "—";

const RobotFuMessage = () => {
  const { data, loading, error, refetch } = useCustomers({ scope: "all" });
  const [tab, setTab] = useState<Tab>("new");
  const [q, setQ] = useState("");
  const [active, setActive] = useState<Customer | null>(null);
  const [template, setTemplate] = useState<WhatsappTemplateKey | undefined>(undefined);
  const [previewKey, setPreviewKey] = useState<WhatsappTemplateKey>("registration_received");
  const [senderNames, setSenderNames] = useState<Map<string, string>>(new Map());

  const sorted = useMemo(() => [...data].sort((a, b) => regTime(b) - regTime(a)), [data]);
  const fresh = useMemo(() => sorted.filter((c) => !c.wa_last_messaged_at), [sorted]);
  const messaged = useMemo(
    () =>
      sorted
        .filter((c) => !!c.wa_last_messaged_at)
        .sort((a, b) => new Date(b.wa_last_messaged_at!).getTime() - new Date(a.wa_last_messaged_at!).getTime()),
    [sorted],
  );

  useEffect(() => {
    const ids = Array.from(new Set(messaged.map((c) => c.wa_last_messaged_by).filter((v): v is string => !!v)));
    if (!ids.length) return;
    supabase
      .from("staff_profiles")
      .select("id, full_name")
      .in("id", ids)
      .then(({ data: rows }) => {
        const m = new Map<string, string>();
        (rows ?? []).forEach((r: { id: string; full_name: string | null }) => r.full_name && m.set(r.id, r.full_name));
        setSenderNames(m);
      });
  }, [messaged]);

  const list = tab === "messaged" ? messaged : fresh;
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((c) =>
      [c.full_name, c.phone_number, c.email_address, c.applicant_id].some((v) => (v ?? "").toLowerCase().includes(s)),
    );
  }, [list, q]);

  const sampleCustomer: Customer = sorted[0] ?? ({
    id: "sample", applicant_id: null, full_name: "NAMA PELANGGAN", phone_number: "60123456789",
    user_role: "grabcar", location_choice: null, state: null, customer_status: "new", priority_status: null,
    next_follow_up_date: null, remarks: null, admin_in_charge: null, assignment_status: null,
    email_address: "contoh@gmail.com",
  } as Customer);

  const tabs: { key: Tab; label: string; icon: typeof Inbox; count?: number }[] = [
    { key: "new", label: "New Registrations", icon: Inbox, count: fresh.length },
    { key: "messaged", label: "Already Messaged", icon: CheckCheck, count: messaged.length },
    { key: "templates", label: "Message Templates", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-charcoal flex items-center gap-2">
            <Bot className="w-6 h-6 text-brand" /> Robot FU Message
          </h1>
          <p className="text-sm text-muted-foreground">
            Newest registrations first · send WhatsApp follow-ups with auto-filled templates.
          </p>
        </div>
        <Button variant="outline" onClick={refetch} disabled={loading}>
          <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
              tab === t.key ? "border-brand bg-brand/10 shadow-sm" : "border-border bg-card hover:border-brand/50"
            }`}
          >
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <t.icon className={`w-5 h-5 ${tab === t.key ? "text-brand" : "text-muted-foreground"}`} />
              {t.label}
            </span>
            {t.count !== undefined && <Badge variant="outline">{t.count}</Badge>}
          </button>
        ))}
      </div>

      {tab === "templates" ? (
        <Card className="p-4 grid gap-4 md:grid-cols-[240px_1fr]">
          <div className="space-y-1">
            {WHATSAPP_TEMPLATES.map((t) => (
              <button
                key={t.key}
                onClick={() => setPreviewKey(t.key)}
                className={`w-full text-left rounded-md px-3 py-2 text-sm transition-colors ${
                  previewKey === t.key ? "bg-brand/10 text-brand font-medium" : "hover:bg-muted text-foreground"
                }`}
              >
                {t.title}
                <span className="block text-[11px] text-muted-foreground font-normal">{t.description}</span>
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Preview using {sorted[0] ? `latest customer (${sampleCustomer.full_name})` : "sample data"}. Name, GrabCar/GrabFood, admin, phone and Gmail fill in automatically.
            </p>
            <pre className="whitespace-pre-wrap rounded-md border bg-muted/30 p-4 text-xs font-mono leading-relaxed min-h-[200px]">
              {previewKey === "custom"
                ? "Staff can type their own message when sending."
                : buildWhatsappMessage(previewKey, { customer: sampleCustomer, adminName: sampleCustomer.assigned_admin_name ?? "admin" })}
            </pre>
            <p className="text-xs text-muted-foreground">
              Tip: in the New Registrations list, press WhatsApp Message and pick any template, or type your own.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="p-4 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, Gmail…" className="pl-9" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {loading ? (
            <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-brand" /></div>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {tab === "new" ? "No customers waiting for a message." : "No customers have been messaged yet."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Phone</th>
                    <th className="py-2 pr-3">Service</th>
                    <th className="py-2 pr-3">Admin</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">{tab === "new" ? "Registered" : "Messaged"}</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="py-2 pr-3 font-medium text-foreground">{c.full_name ?? "—"}</td>
                      <td className="py-2 pr-3 font-mono text-xs">{c.phone_number ?? "—"}</td>
                      <td className="py-2 pr-3 capitalize">{c.user_role ?? "—"}</td>
                      <td className="py-2 pr-3">{c.assigned_admin_name ?? "Unassigned"}</td>
                      <td className="py-2 pr-3">
                        <Badge variant="outline" className={statusBadgeClass(c.customer_status)}>
                          {(c.customer_status ?? "new").replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-2 pr-3 text-xs text-muted-foreground">
                        {tab === "new" ? (
                          fmt(c.registration_date ?? c.created_at)
                        ) : (
                          <>
                            {fmt(c.wa_last_messaged_at)}
                            <span className="block">
                              by {senderNames.get(c.wa_last_messaged_by ?? "") ?? "staff"}
                              {c.wa_last_template && ` · ${WHATSAPP_TEMPLATES.find((t) => t.key === c.wa_last_template)?.title ?? c.wa_last_template}`}
                            </span>
                          </>
                        )}
                      </td>
                      <td className="py-2 text-right">
                        <Button
                          size="sm"
                          onClick={() => { setTemplate(undefined); setActive(c); }}
                          className="bg-brand text-brand-foreground hover:bg-brand/90"
                        >
                          <MessageCircle className="w-4 h-4 mr-1.5" /> WhatsApp Message
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <WhatsAppTemplateDialog
        customer={active}
        open={!!active}
        onOpenChange={(o) => !o && setActive(null)}
        onUpdated={refetch}
        adminNameOverride={active?.assigned_admin_name}
        initialTemplate={template}
        trackRobotFu
      />
    </div>
  );
};

export default RobotFuMessage;
