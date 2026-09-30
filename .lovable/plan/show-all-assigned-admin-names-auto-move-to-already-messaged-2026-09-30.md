# Show all assigned admin names + auto-move to "Already Messaged"

## 1. Assigned admin names visible to every staff
Today the admin names come from the staff list, which your database only lets each admin read their own row — so other admins' names show blank.

Fix: add a small safe database function `get_staff_names()` that returns only staff **id + full name** (no email, role or other private data) to any logged-in staff. Use it in:
- All Customers list (Assigned Admin column)
- Robot FU Message page ("by <sender>" and assigned admin)

The staff table's own privacy rules stay unchanged.

## 2. Robot FU: move customer to "Already Messaged" when WhatsApp opens
Today the customer only moves after pressing "Yes, mark as contacted", and the save can silently fail when the customer belongs to another admin (your rules only let the assigned admin edit them).

Fix:
- Pressing **Open WhatsApp** immediately records "messaged by / when / template" and the list refreshes — no confirmation step needed on the Robot FU page.
- Saving goes through a safe database function `mark_customer_wa_messaged(customer_id, template)` that only updates those 3 fields (plus status new -> contacted), so any staff can record it without gaining edit rights to other customer data.
- If the save fails, show a clear error instead of silently doing nothing.
- Other pages using the WhatsApp dialog keep their current confirm behaviour.

## What you need to do
Your database is your own Supabase project, so I'll add the script to `docs/sql/robot_fu.sql` (also includes the 3 message columns in case they were not run yet). Run it once in the Supabase SQL editor.

## Technical details
- `get_staff_names()`: `security definer`, `stable`, returns `table(id uuid, full_name text)`, only when `auth.uid()` exists in `staff_profiles`; grant execute to authenticated.
- `mark_customer_wa_messaged(_id uuid, _template text)`: security definer, checks caller is staff, updates `wa_last_messaged_at=now()`, `wa_last_messaged_by=auth.uid()`, `wa_last_template`, and `customer_status` if null/new.
- Edit `useCustomers.ts` and `RobotFuMessage.tsx` to use `rpc("get_staff_names")`; edit `WhatsAppTemplateDialog.tsx` so `trackRobotFu` calls the RPC in `openWhatsApp` and closes + `onUpdated()`.
