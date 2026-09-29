# Robot FU Message page

A new page, available to every staff role (Admin, Boss, IT Tech, Super Admin), for sending follow-up WhatsApp messages to customers.

## What the page shows

A customer list in the same style as "All Customer Data", sorted newest registration first. Each row's action button becomes **WhatsApp Message**.

Three buttons at the top:

1. **New Registrations**: customers nobody has messaged yet, newest first.
2. **Already Messaged**: customers who have been sent a WhatsApp message, with who sent it and when. When someone sends a message from list 1, that customer moves here.
3. **Message Templates**: a place to view the presets and pick one or type their own mesej.

## Sending a message

Pressing WhatsApp Message opens a box where staff can:

- choose a preset (list below), or
- type a message from scratch, or edit the preset.

Details fill in automatically: customer name, GrabCar or GrabFood heading, the assigned admin's name (or the sender's name if nobody is assigned), phone number and Gmail.
"Open WhatsApp" opens wa.me with the message ready. After a confirm step ("I sent it"), the customer is marked as messaged.

## Presets (from your file)

- FU Robot Presub (registration received, Gmail check, PSV refund campaign)
- FU Lead Qualified (standard version)
- FU Lead Qualified with the RM75 PSV course promo
- FU PSV Passed
- FU PSV Done / Documents Pending
- Not Interested, Duplicate (your file left these empty, so I'll keep the current wording)

The existing presets will be updated to match your file's wording.

## One step for you

Your database is your own Supabase project. I'll save a short SQL script that adds "messaged at", "messaged by" and "template used" to customers. You'll need to run it in the Supabase SQL editor. Until you do, the page will still show customers, but the "Already Messaged" list will stay empty.

## Technical details

- New `src/pages/dashboards/shared/RobotFuMessage.tsx`, using `useCustomers({scope:"all"})` sorted by `registration_date ?? created_at` descending. Tabs filter on `wa_last_messaged_at`.
- Add a "Robot FU Message" nav item and route (`robot-fu`) in Admin, Boss, ITTech and SuperAdmin dashboards.
- Reuse and extend `WhatsAppTemplateDialog`: add a "Custom (type your own)" option. On confirm, update `wa_last_messaged_at`, `wa_last_messaged_by`, `wa_last_template`.
- Update `src/lib/whatsappTemplates.ts` with the new wording and a `lead_qualified_promo` key.
- `docs/sql/robot_fu.sql`: `ALTER TABLE customers ADD COLUMN IF NOT EXISTS` for the 3 columns. Existing update RLS still applies.