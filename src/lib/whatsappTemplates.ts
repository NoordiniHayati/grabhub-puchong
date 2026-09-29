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
  | "lead_qualified_promo"
  | "psv_passed"
  | "psv_done_docs_pending"
  | "not_interested"
  | "duplicate_registration"
  | "custom";

export interface WhatsappTemplate {
  key: WhatsappTemplateKey;
  title: string;
  description: string;
}

export const WHATSAPP_TEMPLATES: WhatsappTemplate[] = [
  { key: "registration_received", title: "FU Robot Presub", description: "Registration received, Gmail check & PSV refund campaign" },
  { key: "lead_qualified", title: "FU Lead Qualified", description: "Registration not complete, PSV refund info, STOP opt-out" },
  { key: "lead_qualified_promo", title: "FU Lead Qualified (RM75 promo)", description: "Lead follow-up with PSV course RM75 promo" },
  { key: "psv_passed", title: "FU PSV Passed", description: "Bring documents to JPJ for PSV licence" },
  { key: "psv_done_docs_pending", title: "FU PSV Done", description: "Request remaining documents" },
  { key: "not_interested", title: "Not Interested", description: "Soft check-in with STOP opt-out" },
  { key: "duplicate_registration", title: "Duplicate", description: "Confirm details to resolve duplicate record" },
  { key: "custom", title: "Custom (type your own)", description: "Write your own message" },
];

interface BuildArgs {
  customer: Customer;
  adminName?: string | null;
}

const safe = (v?: string | null, fallback = "—") => (v && String(v).trim() ? String(v).trim() : fallback);

const REFUND = `Untuk pengetahuan cik, Grab masih lagi meneruskan pulangan semula kos pendaftaran seperti di bawah selepas akaun cik diaktifkan.
Kos Kursus PSV - sehingga RM150
Kos pemeriksaan kesihatan - RM50
Kos Lesen PSV tahun pertama - RM20
Kos PUSPAKOM kali pertama - RM70`;

export const buildWhatsappMessage = (
  key: WhatsappTemplateKey,
  { customer, adminName }: BuildArgs,
): string => {
  const fullName = safe(customer.full_name, "Encik/Cik");
  const phone = safe(customer.phone_number, "-");
  const email = safe(customer.email_address, "-");
  const admin = safe(adminName, "admin");
  const role = (customer.user_role ?? "").toLowerCase();
  const isGrabFood = role.includes("food");
  const service = isGrabFood ? "GrabFood Rider" : "Grabcar Driver";
  const header = isGrabFood ? "*GRABFOOD REGISTRATION MALAYSIA*" : "*GRABCAR REGISTRATION MALAYSIA*";

  switch (key) {
    case "custom":
      return "";
    case "registration_received":
      return `*${isGrabFood ? "GRABFOOD" : "GRABCAR"} MALAYSIA*

Salam & Hi ${fullName}!

Saya ${admin}, admin yang akan membantu pendaftaran anda. Kami telah menerima permohonan pendaftaran GRAB anda.

Sebelum itu, sila sahkan butiran di bawah untuk kami bukakan akaun 'GRAB Online Training' anda. Akaun ini menggunakan Google Account sahaja, pastikan Gmail anda betul dan sekiranya email diberikan bukan Gmail sila berikan Gmail anda.

Nombor Telefon: ${phone}
Gmail: ${email}

*KEMPEN PEMULANGAN SEMULA KOS PSV*
Daftar dan aktifkan akaun anda segera untuk mendapatkan pemulangan semula kos kursus PSV (RM100-150), kos pemeriksaan kesihatan (RM50), kos lesen psv setahun (RM20). Kempen bakal dihentikan tak lama lagi. Tertakluk terma & syarat.`;
    case "lead_qualified":
      return `*GRAB DRIVER REGISTRATION*

Pendaftaran Encik/Cik ${fullName} masih belum selesai. Saya masih belum menerima pengesahan tempahan kursus PSV cik. Sekiranya ada apa yang tak faham, cik boleh maklumkan kepada saya. Saya akan cuba bantu cik.

${REFUND}

*Anda menerima mesej ini kerana anda pernah berurusan dengan kami untuk mendaftar sebagai ${service}. Sekiranya anda tidak mahu terima mesej seperti ini lagi, boleh reply STOP dan kami akan remove dari senarai hebahan kami 🥰*`;
    case "lead_qualified_promo":
      return `*GRAB DRIVER REGISTRATION*

Pendaftaran Encik/Cik ${fullName} masih belum selesai. Sekiranya ada apa yang tak faham, cik boleh maklumkan kepada saya. Saya akan cuba bantu cik.

${REFUND}

Kursus PSV ada promo RM75 untuk tempoh terhad sahaja ‼️

*Anda menerima mesej ini kerana anda pernah berurusan dengan kami untuk mendaftar sebagai ${service}. Mohon reply mesej dari admin, terima kasih 🥰🙏🏻*`;
    case "psv_passed":
      return `${header}

Salam & Hi ${fullName},

Pendaftaran ${service} anda hampir selesai.
Sila bawa dokumen yang diperlukan untuk dapatkan Lesen PSV cik di JPJ. Sekiranya ada yang kurang pasti boleh maklumkan kepada saya.

${REFUND.replace("sehingga RM150", "sehingga RM150 (bergantung kos kursus psv)")}

Boleh saya dapatkan tarikh cik akan ke JPJ?

Dah collect lesen PSV di JPJ ke? Jika dah boleh send dekat saya untuk submit dalam form.`;
    case "psv_done_docs_pending":
      return `${header}

Salam & Hi ${fullName},

Pendaftaran ${service} anda hampir selesai.
Sila sertakan dokumen yang belum lengkap kepada saya untuk meneruskan proses pendaftaran Grab.

${REFUND.replace("sehingga RM150", "sehingga RM150 (bergantung kos kursus psv)")}

*Anda menerima mesej ini kerana anda pernah berurusan dengan kami untuk mendaftar sebagai ${service}. Mohon reply mesej dari admin, terima kasih 🥰🙏🏻*`;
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
