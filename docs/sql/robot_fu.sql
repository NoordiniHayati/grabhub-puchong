-- Robot FU Message: track WhatsApp follow-ups per customer
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_messaged_at timestamptz;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_messaged_by uuid;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS wa_last_template text;
CREATE INDEX IF NOT EXISTS customers_wa_last_messaged_at_idx ON public.customers (wa_last_messaged_at);

-- Staff names visible to all staff (id + name only)
CREATE OR REPLACE FUNCTION public.get_staff_names()
RETURNS TABLE(id uuid, full_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.full_name FROM public.staff_profiles s
  WHERE EXISTS (SELECT 1 FROM public.staff_profiles me WHERE me.id = auth.uid());
$$;
GRANT EXECUTE ON FUNCTION public.get_staff_names() TO authenticated;

-- Record a WhatsApp follow-up (any staff)
CREATE OR REPLACE FUNCTION public.mark_customer_wa_messaged(_id uuid, _template text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.staff_profiles WHERE id = auth.uid()) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  UPDATE public.customers SET
    wa_last_messaged_at = now(),
    wa_last_messaged_by = auth.uid(),
    wa_last_template = _template,
    customer_status = CASE WHEN customer_status IS NULL OR customer_status = 'new' THEN 'contacted' ELSE customer_status END
  WHERE id = _id;
END;
$$;
GRANT EXECUTE ON FUNCTION public.mark_customer_wa_messaged(uuid, text) TO authenticated;
