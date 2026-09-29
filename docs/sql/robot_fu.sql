-- Robot FU Message: track WhatsApp follow-ups per customer
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_messaged_at timestamptz;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_messaged_by uuid;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_template text;
CREATE INDEX IF NOT EXISTS customers_wa_last_messaged_at_idx ON public.customers (wa_last_messaged_at);
