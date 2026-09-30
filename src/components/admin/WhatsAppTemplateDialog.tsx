import { useEffect, useMemo, useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { MessageCircle, ExternalLink, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import {
  WHATSAPP_TEMPLATES, WhatsappTemplateKey,
  buildWhatsappMessage, buildWhatsappUrl, normalizeWhatsappPhone, suggestTemplate,
} from "@/lib/whatsappTemplates";
import type { Customer } from "@/lib/customers";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface Props {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onUpdated?: () => void;
  /** Override admin name used in templates (e.g. assigned admin). */
  adminNameOverride?: string | null;
  /** Initial template to preselect. */
  initialTemplate?: WhatsappTemplateKey;
  /** When true, confirming records the Robot FU "messaged" fields. */
  trackRobotFu?: boolean;
}

export const WhatsAppTemplateDialog = ({ customer, open, onOpenChange, onUpdated, adminNameOverride, initialTemplate, trackRobotFu }: Props) => {
  const { profile } = useAuth();
  const adminName = adminNameOverride || profile?.full_name || profile?.email || "admin";

  const [templateKey, setTemplateKey] = useState<WhatsappTemplateKey>("registration_received");
  const [message, setMessage] = useState("");
  const [edited, setEdited] = useState(false);
  const [stage, setStage] = useState<"compose" | "confirm">("compose");
  const [saving, setSaving] = useState(false);

  // Reset when (re)opened or customer changes
  useEffect(() => {
    if (!open || !customer) return;
    const suggested = initialTemplate ?? suggestTemplate(customer);
    setTemplateKey(suggested);
    setMessage(buildWhatsappMessage(suggested, { customer, adminName }));
    setEdited(false);
    setStage("compose");
  }, [open, customer, adminName, initialTemplate]);

  // Regenerate when template changes (unless user has edited)
  useEffect(() => {
    if (!open || !customer || edited) return;
    setMessage(buildWhatsappMessage(templateKey, { customer, adminName }));
  }, [templateKey, customer, adminName, open, edited]);

  const normalizedPhone = useMemo(
    () => normalizeWhatsappPhone(customer?.phone_number),
    [customer?.phone_number],
  );
  const hasPhone = !!normalizedPhone;

  if (!customer) return null;

  const openWhatsApp = async () => {
    if (!hasPhone) {
      toast.error("This applicant has no phone number.");
      return;
    }
    const url = buildWhatsappUrl(customer.phone_number ?? "", message);
    window.open(url, "_blank", "noopener,noreferrer");
    if (!trackRobotFu) {
      setStage("confirm");
      return;
    }
    setSaving(true);
    const { error } = await supabase.rpc("mark_customer_wa_messaged", {
      _id: customer.id,
      _template: templateKey,
    });
    setSaving(false);
    if (error) {
      toast.error(`Could not record message: ${error.message}`);
      return;
    }
    toast.success("Moved to Already Messaged");
    onUpdated?.();
    onOpenChange(false);
  };

  const markContacted = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("customers")
      .update({
        customer_status: customer.customer_status === "new" || !customer.customer_status ? "contacted" : customer.customer_status,
        ...(trackRobotFu
          ? {
              wa_last_messaged_at: new Date().toISOString(),
              wa_last_messaged_by: profile?.id ?? null,
              wa_last_template: templateKey,
            }
          : {}),
      })
      .eq("id", customer.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Marked as contacted");
    onUpdated?.();
    onOpenChange(false);
  };

  const keepPending = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-brand" />
            WhatsApp Message Template
          </DialogTitle>
          <DialogDescription>
            {customer.full_name ?? "Applicant"} ·{" "}
            <span className="font-mono">{customer.phone_number ?? "no phone"}</span>
            {customer.user_role && <> · {customer.user_role}</>}
          </DialogDescription>
        </DialogHeader>

        {stage === "compose" ? (
          <div className="space-y-4">
            {!hasPhone && (
              <div className="flex items-start gap-2 text-xs p-3 rounded-md border border-destructive/40 bg-destructive/5 text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>This applicant has no phone number. Add one before sending.</span>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs">Template type</Label>
              <Select
                value={templateKey}
                onValueChange={(v) => { setTemplateKey(v as WhatsappTemplateKey); setEdited(false); }}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WHATSAPP_TEMPLATES.map((t) => (
                    <SelectItem key={t.key} value={t.key}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                {WHATSAPP_TEMPLATES.find((t) => t.key === templateKey)?.description}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Message preview · edit before sending</Label>
                {edited && <Badge variant="outline" className="text-[10px]">edited</Badge>}
              </div>
              <Textarea
                rows={14}
                value={message}
                onChange={(e) => { setMessage(e.target.value); setEdited(true); }}
                className="font-mono text-xs leading-relaxed"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>To: +{normalizedPhone || "—"}</span>
                <span>{message.length} chars</span>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button
                onClick={openWhatsApp}
                disabled={!hasPhone || !message.trim()}
                className="bg-brand text-brand-foreground hover:bg-brand/90"
              >
                <ExternalLink className="w-4 h-4 mr-1.5" /> Open WhatsApp
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-md border bg-muted/30 text-sm">
              <p className="font-medium text-foreground">Did you send this message?</p>
              <p className="text-xs text-muted-foreground mt-1">
                WhatsApp opened in a new tab. Confirm whether the message was actually sent.
              </p>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={keepPending} disabled={saving}>
                No, keep pending
              </Button>
              <Button
                onClick={markContacted}
                disabled={saving}
                className="bg-brand text-brand-foreground hover:bg-brand/90"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1.5" />}
                Yes, mark as contacted
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
