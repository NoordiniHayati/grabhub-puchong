import { useCallback, useEffect, useState } from "react";
import { Loader2, ShieldCheck, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface ResetRequest {
  id: string;
  user_id: string;
  email: string | null;
  status: string;
  created_at: string;
}

const MfaResetRequests = () => {
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("mfa_reset_requests")
      .select("id, user_id, email, status, created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (err) setError(err.message);
    setRequests((data as ResetRequest[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const approve = async (req: ResetRequest) => {
    setApprovingId(req.id);

    const { error: rpcErr } = await supabase.rpc("boss_delete_mfa_factor", {
      target_user_id: req.user_id,
    });

    if (rpcErr) {
      toast.error(rpcErr.message || "Could not remove the authenticator.");
      setApprovingId(null);
      return;
    }

    const { error: updErr } = await supabase
      .from("mfa_reset_requests")
      .update({ status: "approved" })
      .eq("id", req.id);

    setApprovingId(null);

    if (updErr) {
      toast.error(updErr.message);
      return;
    }

    toast.success(
      `${req.email ?? "The user"} can now log in and set up a new authenticator.`
    );
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-charcoal flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand" /> Authenticator Reset Requests
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Approve a request to remove the staff member's authenticator so they can scan a new QR code.
          </p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <Card className="p-6">
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading requests…
          </div>
        ) : requests.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">
            No pending reset requests.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Date requested</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id} className="border-b border-border/60 last:border-0">
                    <td className="py-3 pr-4 font-medium text-charcoal">{req.email ?? "—"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {new Date(req.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline" className="bg-charcoal/10 text-charcoal border-charcoal/20">
                        {req.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <Button
                        size="sm"
                        className="gradient-brand"
                        onClick={() => void approve(req)}
                        disabled={approvingId === req.id}
                      >
                        {approvingId === req.id ? (
                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Approving…</>
                        ) : (
                          "Approve Reset"
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default MfaResetRequests;
