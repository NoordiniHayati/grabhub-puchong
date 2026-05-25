import type { Customer } from "@/lib/customers";

/** Normalize a Malaysian phone number for wa.me links. */
export const normalizeWhatsappPhone = (raw?: string | null): string => {
  if (!raw) return "";
  let digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("60")) return digits;
  if (digits.startsWith("0")) return "60" + digits.slice(1);
  return "60" + digits;
};

export type WhatsappTemplateKey =
  | "registration_received"
  | "lead_qualified"
  | "psv_passed"
  | "psv_done_docs_pending"
  | "not_interested"
  | "duplicate_registration";

export interface WhatsappTemplate {
  key: WhatsappTemplateKey;
  title: string;
  description: string;
}

export const WHATSAPP_TEMPLATES: WhatsappTemplate[] = [
  { key: "registration_received", title: "Registration Received", description: "Pre-submission confirmation & Gmail check" },
  { key: "lead_qualified", title: "Lead Qualified Follow-Up", description: "Pending applicant follow-up with PSV reimbursement info" },
  { key: "psv_passed", title: "PSV Passed", description: "Applicant has passed PSV, awaiting JPJ collection" },
  { key: "psv_done_docs_pending", title: "PSV Done / Documents Pending", description: "Request remaining documents" },
  { key: "not_interested", title: "Not Interested Follow-Up", description: "Soft check-in with STOP opt-out" },
  { key: "duplicate_registration", title: "Duplicate Registration Notice", description: "Confirm details to resolve duplicate record" },
];

interface BuildArgs {
  customer: Customer;
  adminName?: string | null;
}

const safe = (v?: string | null, fallback = "—") => (v && String(v).trim() ? String(v).trim() : fallback);

export const buildWhatsappMessage = (
  key: WhatsappTemplateKey,
  { customer, adminName }: BuildArgs,
): string => {
  const fullName = safe(customer.full_name, "Encik/Cik");
  const phone = safe(customer.phone_number, "-");
  const email = safe(customer.email_address, "-");
  const admin = safe(adminName, "admin");
  const role = (customer.user_role ?? "").toLowerCase();
  const isGrabFood = role.includes("grabfood");

  switch (key) {
    case "registration_received": {
      const header = isGrabFood ? "*GRABFOOD REGISTRATION MALAYSIA*" : "*GRABCAR MALAYSIA*";
      return `${header}

Salam & Hi ${fullName}!

Saya ${admin}, admin yang akan membantu pendaftaran anda. Kami telah menerima permohonan pendaftaran GRAB anda.

Sebelum itu, sila sahkan butiran di bawah untuk kami bukakan akaun *GRAB Online Training* anda. Akaun ini menggunakan Google Account sahaja, pastikan Gmail anda betul. Jika email yang diberikan bukan Gmail, sila berikan Gmail anda.

Nombor Telefon: ${phone}
Gmail: ${email}

*KEMPEN PEMULANGAN SEMULA KOS PSV*

Daftar dan aktifkan akaun anda segera untuk mendapatkan pemulangan semula kos kursus PSV, pemeriksaan kesihatan, lesen PSV setahun, dan PUSPAKOM pertama tertakluk kepada terma dan syarat.

Terima kasih.`;
    }
    case "lead_qualified":
      return `*GRAB DRIVER REGISTRATION*

Pendaftaran Encik/Cik ${fullName} masih belum selesai. Saya masih belum menerima pengesahan seterusnya daripada pihak Encik/Cik.

Sekiranya ada apa-apa yang kurang jelas, Encik/Cik boleh maklumkan kepada saya. Saya akan cuba bantu.

Untuk pengetahuan Encik/Cik, Grab masih meneruskan pulangan semula kos pendaftaran seperti di bawah selepas akaun diaktifkan:

Kos Kursus PSV - sehingga RM150
Kos Pemeriksaan Kesihatan - RM50
Kos Lesen PSV Tahun Pertama - RM20
Kos PUSPAKOM Kali Pertama - RM70

*Anda menerima mesej ini kerana anda pernah berurusan dengan kami untuk mendaftar sebagai Grab Driver. Jika tidak mahu menerima mesej seperti ini lagi, boleh reply STOP dan kami akan keluarkan daripada senarai hebahan kami.*`;

    case "psv_passed":
      return `*GRABCAR REGISTRATION MALAYSIA*

Salam & Hi ${fullName},

Pendaftaran GrabCar Driver anda hampir selesai.

Sila bawa dokumen yang diperlukan untuk mendapatkan Lesen PSV di JPJ. Sekiranya ada perkara yang kurang pasti, boleh maklumkan kepada saya.

Untuk pengetahuan Encik/Cik, Grab masih meneruskan pulangan semula kos pendaftaran seperti di bawah selepas akaun diaktifkan:

Kos Kursus PSV - sehingga RM150
Kos Pemeriksaan Kesihatan - RM50
Kos Lesen PSV Tahun Pertama - RM20
Kos PUSPAKOM Kali Pertama - RM70

Boleh saya dapatkan tarikh Encik/Cik akan ke JPJ?

Jika sudah collect Lesen PSV di JPJ, boleh send kepada saya untuk proses submit dalam form.`;

    case "psv_done_docs_pending":
      return `*GRABCAR REGISTRATION MALAYSIA*

Salam & Hi ${fullName},

Pendaftaran GrabCar Driver anda hampir selesai.

Sila sertakan dokumen yang belum lengkap kepada saya untuk meneruskan proses pendaftaran Grab.

Untuk pengetahuan Encik/Cik, Grab masih meneruskan pulangan semula kos pendaftaran seperti di bawah selepas akaun diaktifkan:

Kos Kursus PSV - sehingga RM150
Kos Pemeriksaan Kesihatan - RM50
Kos Lesen PSV Tahun Pertama - RM20
Kos PUSPAKOM Kali Pertama - RM70

*Anda menerima mesej ini kerana anda pernah berurusan dengan kami untuk mendaftar sebagai GrabCar Driver. Mohon reply mesej daripada admin. Terima kasih.*`;

    case "not_interested":
      return `Salam & Hi ${fullName},

Kami ingin membuat semakan ringkas berkenaan permohonan pendaftaran Grab anda.

Jika Encik/Cik masih berminat untuk meneruskan pendaftaran, boleh reply mesej ini dan admin akan bantu proses seterusnya.

Jika tidak berminat buat masa ini, boleh reply *STOP* dan kami akan keluarkan daripada senarai follow-up.

Terima kasih.`;

    case "duplicate_registration":
      return `Salam & Hi ${fullName},

Kami dapati maklumat pendaftaran anda mungkin telah wujud dalam sistem kami sebelum ini.

Untuk mengelakkan pertindihan rekod, sila sahkan maklumat berikut:

Nombor Telefon: ${phone}
Gmail: ${email}

Admin akan semak semula rekod anda dan maklumkan langkah seterusnya.

Terima kasih.`;
  }
};

/** Suggest the most likely template based on customer state. */
export const suggestTemplate = (c: Customer): WhatsappTemplateKey => {
  if (c.duplicate_flag) return "duplicate_registration";
  const status = (c.customer_status ?? "").toLowerCase();
  const psv = (c.psv_license_status ?? "").toLowerCase();
  if (status === "new") return "registration_received";
  if (status === "pending_documents") return "psv_done_docs_pending";
  if (psv === "have_psv") return "psv_passed";
  if (status === "cold_lead" || status === "inactive" || status === "rejected") return "not_interested";
  return "lead_qualified";
};

export const buildWhatsappUrl = (phone: string, message: string) =>
  `https://wa.me/${normalizeWhatsappPhone(phone)}?text=${encodeURIComponent(message)}`;
