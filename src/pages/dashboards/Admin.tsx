import RobotFuMessage from "./shared/RobotFuMessage";
import { Routes, Route, NavLink as RouterNavLink, Navigate, useSearchParams } from "react-router-dom";
import {
  LayoutDashboard, Users, UserCheck, Phone, CalendarOff, Calendar, Settings,
  Clock, MessageCircle, AlertCircle, CheckCircle2, Loader2, CalendarClock, ClipboardList,
  Bot,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { PagePlaceholder } from "@/components/dashboard/PagePlaceholder";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCustomers } from "@/hooks/useCustomers";
import { CustomerTable } from "@/components/admin/CustomerTable";
import { AllCustomersTable } from "@/components/admin/AllCustomersTable";
import { MyCustomersTable } from "@/components/admin/MyCustomersTable";
import { ContactListView } from "@/components/admin/ContactListView";
import { CustomerActionsDialog } from "@/components/admin/CustomerActionsDialog";
import { CustomerDetailDrawer } from "@/components/admin/CustomerDetailDrawer";
import { Customer, isOverdue, isToday, telLink, waLink, statusBadgeClass } from "@/lib/customers";
import BiodataSettings from "@/components/dashboard/BiodataSettings";
import LeaveApplication from "./admin/LeaveApplication";
import { PsvCalendarPage } from "@/components/psv/PsvCalendarPage";

const items = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "All Customer Data", to: "/admin/all-customers", icon: Users },
  { label: "One-Click WhatsApp follow-up", to: "/admin/robot-fu", icon: Bot },
  { label: "My Customer Data", to: "/admin/my-customers", icon: UserCheck },
  { label: "Contact List", to: "/admin/contacts", icon: Phone },
  { label: "Leave Application", to: "/admin/leave", icon: CalendarOff },
  { label: "PSV Calendar", to: "/admin/psv-calendar", icon: Calendar },
  { label: "Biodata & Settings", to: "/admin/settings", icon: Settings },
];

const useMyId = () => {
  const { user } = useAuth();
  return user?.id ?? null;
};

const Overview = () => {
  const myId = useMyId();
  const { data, loading, error, refetch } = useCustomers({ adminId: myId, scope: "mine" });
  const [active, setActive] = useState<Customer | null>(null);

  const followups = useMemo(
    () => data.filter((c) => isToday(c.next_follow_up_date) || isOverdue(c.next_follow_up_date)),
    [data],
  );
  const todayCount = data.filter((c) => isToday(c.next_follow_up_date)).length;
  const overdueCount = data.filter((c) => isOverdue(c.next_follow_up_date)).length;
  const walkIns = data.filter((c) => c.priority_status === "walk_in" || c.priority_status === "urgent");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Operations workspace</div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-1">My Work Log</h1>
        <p className="text-sm text-muted-foreground mt-1">Today's priorities, follow-ups, and case movement from your assigned caseload.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="My Active Caseload" value={loading ? "…" : data.length} icon={Users} />
        <StatCard label="Today's Contact Queue" value={loading ? "…" : todayCount} icon={Clock} accent="charcoal" />
        <StatCard label="Walk-In Priority Lane" value={loading ? "…" : walkIns.length} icon={UserCheck} />
        <StatCard label="Overdue Follow-Ups" value={loading ? "…" : overdueCount} icon={AlertCircle} accent="muted" />
      </div>

      {error && (
        <Card className="p-4 border-destructive/40 bg-destructive/5 text-sm text-destructive">{error}</Card>
      )}

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="glass p-6 border-border/40">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-display font-semibold text-foreground">Today's Contact Queue</h3>
              <p className="text-xs text-muted-foreground">Cases needing outreach today or already overdue.</p>
            </div>
            <Badge variant="outline" className="bg-brand/10 text-brand border-brand/30">{followups.length}</Badge>
          </div>
          {loading ? (
            <div className="py-6 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-brand" /></div>
          ) : followups.length === 0 ? (
            <div className="text-sm text-muted-foreground py-6 text-center">Inbox zero — no follow-ups due right now.</div>
          ) : (
            <div className="space-y-2.5">
              {followups.slice(0, 6).map((c) => {
                const overdue = isOverdue(c.next_follow_up_date);
                return (
                  <div key={c.id} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${overdue ? "border-destructive/40 bg-destructive/10" : "border-border/50 bg-foreground/[0.02] hover:border-brand/40"}`}>
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-foreground truncate">{c.full_name ?? "—"}</div>
                      <div className={`text-xs ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
                        {overdue ? "Overdue · " : "Due today · "}{c.applicant_id ?? c.phone_number}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button asChild size="icon" variant="ghost"><a href={telLink(c.phone_number)}><Phone className="w-4 h-4" /></a></Button>
                      <Button asChild size="icon" variant="ghost"><a href={waLink(c.phone_number)} target="_blank" rel="noreferrer"><MessageCircle className="w-4 h-4" /></a></Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="glass p-6 border-border/40">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-display font-semibold text-foreground">Latest Case Movement</h3>
              <p className="text-xs text-muted-foreground">Most recent updates across your caseload.</p>
            </div>
          </div>
          {loading ? (
            <div className="py-6 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-brand" /></div>
          ) : data.length === 0 ? (
            <div className="text-sm text-muted-foreground py-6 text-center">No cases assigned yet.</div>
          ) : (
            <div className="space-y-2.5">
              {data.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-start gap-3 p-3 rounded-xl bg-foreground/[0.02] border border-border/40">
                  <div className="w-9 h-9 rounded-xl gradient-brand shrink-0 flex items-center justify-center text-brand-foreground text-xs font-bold shadow-brand">
                    {c.full_name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  <div className="text-sm flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{c.full_name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className={statusBadgeClass(c.customer_status)}>{(c.customer_status ?? "new").replace(/_/g, " ")}</Badge>
                      <span>{c.user_role ?? ""}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="glass p-6 border-border/40">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-semibold text-foreground">Walk-In Priority Lane</h3>
            <p className="text-xs text-muted-foreground">High-priority applicants and walk-in cases needing attention.</p>
          </div>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30">{walkIns.length}</Badge>
        </div>
        {loading ? (
          <div className="py-6 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-brand" /></div>
        ) : walkIns.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">No walk-in or urgent applicants in your lane.</div>
        ) : (
          <CustomerTable rows={walkIns} loading={false} error={null} canEdit={(c) => c.admin_in_charge === myId} onEdit={setActive} />
        )}
      </Card>

      <CustomerActionsDialog
        key={active?.id ?? "none"}
        customer={active}
        open={!!active}
        onOpenChange={(o) => !o && setActive(null)}
        onSaved={refetch}
      />
    </div>
  );
};

const MyCustomersPage = () => {
  const myId = useMyId();
  const { data, loading, error, refetch } = useCustomers({ adminId: myId, scope: "mine" });
  const [, setActive] = useState<Customer | null>(null);
  const [searchParams] = useSearchParams();
  const initialCustomerId = searchParams.get("customer");

  const stats = useMemo(() => {
    const today = data.filter((c) => isToday(c.next_follow_up_date)).length;
    const overdue = data.filter((c) => isOverdue(c.next_follow_up_date)).length;
    const urgent = data.filter((c) => c.priority_status === "urgent" || c.priority_status === "walk_in").length;
    const completed = data.filter((c) => c.customer_status === "completed").length;
    const pending = data.filter((c) =>
      ["new", "contacted", "pending_documents", "waiting_customer_response", "psv_required", "under_review"].includes(c.customer_status ?? "new"),
    ).length;
    return { total: data.length, today, overdue, urgent, completed, pending };
  }, [data]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">My applicant workspace</div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-1">My Active Caseload</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {stats.total} applicants currently under your responsibility · monitor follow-ups, priorities and workflow.
          </p>
        </div>
        <Button variant="outline" onClick={refetch} disabled={loading}>Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Total Caseload" value={loading ? "…" : stats.total} icon={Users} />
        <StatCard label="Today's Queue" value={loading ? "…" : stats.today} icon={Clock} accent="charcoal" />
        <StatCard label="Overdue" value={loading ? "…" : stats.overdue} icon={AlertCircle} accent="muted" />
        <StatCard label="Walk-In Priority" value={loading ? "…" : stats.urgent} icon={CalendarClock} />
        <StatCard label="Pending Case Actions" value={loading ? "…" : stats.pending} icon={ClipboardList} accent="muted" />
        <StatCard label="Completed Applications" value={loading ? "…" : stats.completed} icon={CheckCircle2} />
      </div>

      <MyCustomersTable
        rows={data}
        loading={loading}
        error={error}
        onEdit={setActive}
        refetch={refetch}
        initialCustomerId={initialCustomerId}
      />
    </div>
  );
};

const AllCustomersPage = () => {
  const myId = useMyId();
  const { data, loading, error, refetch } = useCustomers({ scope: "all" });
  const [, setActive] = useState<Customer | null>(null);
  const mineCount = useMemo(() => data.filter((c) => c.admin_in_charge === myId).length, [data, myId]);
  const [searchParams] = useSearchParams();
  const initialCustomerId = searchParams.get("customer");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Operations workspace</div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-1">Applicant Operations Board</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Monitor registrations, follow-ups, priorities, and assigned workload from one operational view. {data.length} records · {mineCount} assigned to you.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={refetch} disabled={loading}>Refresh</Button>
        </div>
      </div>
      <AllCustomersTable
        rows={data}
        loading={loading}
        error={error}
        myId={myId}
        onEdit={setActive}
        refetch={refetch}
        initialCustomerId={initialCustomerId}
      />
    </div>
  );
};

const ContactsPage = () => {
  const myId = useMyId();
  const { data, loading, error, refetch } = useCustomers({ adminId: myId, scope: "mine" });
  const [active, setActive] = useState<Customer | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "personal" | "application" | "vehicle" | "notes">("overview");
  const [focusBolt, setFocusBolt] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">Communication workspace</div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-1">Follow-Up Command Center</h1>
          <p className="text-sm text-muted-foreground mt-1">Daily outreach queue for your assigned applicants — triage, contact, and reschedule from a single view.</p>
        </div>
        <Button variant="outline" onClick={refetch} disabled={loading}>Refresh</Button>
      </div>
      <ContactListView
        rows={data}
        loading={loading}
        error={error}
        refetch={refetch}
        onEdit={(c, opts) => {
          setActiveTab(opts?.tab ?? "overview");
          setFocusBolt(!!opts?.focusBoltUrl);
          setActive(c);
        }}
      />
      <CustomerDetailDrawer
        key={active?.id ?? "none"}
        customer={active}
        open={!!active}
        onOpenChange={(o) => {
          if (!o) {
            setActive(null);
            setFocusBolt(false);
          }
        }}
        editable
        initialTab={activeTab}
        focusBoltUrl={focusBolt}
        onSaved={refetch}
      />
    </div>
  );
};

const Admin = () => (
  <Routes>
    <Route element={<DashboardLayout role="admin" roleLabel="Admin" items={items} />}>
      <Route index element={<Overview />} />
      <Route path="robot-fu" element={<RobotFuMessage />} />
      <Route path="all-customers" element={<AllCustomersPage />} />
      <Route path="my-customers" element={<MyCustomersPage />} />
      <Route path="customers" element={<Navigate to="/admin/all-customers" replace />} />
      <Route path="contacts" element={<ContactsPage />} />
      <Route path="leave" element={<LeaveApplication />} />
      <Route path="psv-calendar" element={<PsvCalendarPage role="admin" />} />
      <Route path="settings" element={<BiodataSettings roleLabel="Admin" />} />
    </Route>
  </Routes>
);
export default Admin;
