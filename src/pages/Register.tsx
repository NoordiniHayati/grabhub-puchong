import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Bike,
  MapPin,
  RefreshCw,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
  Loader2,
  ShieldCheck,
  XCircle,
  Footprints,
  Ban,
  Info,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/site/Logo";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import {
  isValidMalaysiaPhone,
  sanitizeMalaysiaPhoneInput,
  MALAYSIA_PHONE_PLACEHOLDER,
  MALAYSIA_PHONE_HELPER_EN,
  MALAYSIA_PHONE_ERROR_EN,
  normalizeName,
  isValidFullName,
  FULL_NAME_ERROR_EN,
  normalizeIC,
  isValidMalaysiaIC,
  IC_ERROR_EN,
  normalizeEmail,
  isValidGmail,
  GMAIL_ERROR_EN,
} from "@/utils/customerValidation";

import { RECAPTCHA_SITE_KEY } from "@/components/security/RecaptchaVerifier";

type UserRole = "GrabCar" | "GrabFood" | "";
type AccountStatus = "new" | "reactivation" | "";
type LocationChoice = "Klang Valley" | "Outside Klang Valley" | "Sabah & Sarawak" | "";

const STEPS = [
  { short: "Personal", long: "Personal" },
  { short: "Role", long: "Role" },
  { short: "Location", long: "Location" },
  { short: "Account", long: "Account" },
  { short: "Eligibility", long: "Eligibility Check" },
  { short: "Vehicle", long: "Vehicle Information" },
];

const MALAYSIAN_STATES = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "Kuala Lumpur",
  "Labuan",
  "Putrajaya",
];

const GRABCAR_LICENSES = [
  { v: "Full License D", label: "Full License (D)", ok: true },
  { v: "License P", label: "(P) License", ok: false },
  { v: "License L", label: "(L) License", ok: false },
  { v: "No License", label: "I don't have a license", ok: false },
];

const GRABFOOD_LICENSES = [
  { v: "Full License B2 / B Full", label: "Full License (B2 / B Full)", ok: true },
  { v: "License P", label: "(P) License", ok: true },
  { v: "License L", label: "(L) License", ok: false },
  { v: "No License", label: "I don't have a license", ok: false },
];

interface RegisterProps {
  walkIn?: boolean;
}

const Register = ({ walkIn = false }: RegisterProps = {}) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [userRole, setUserRole] = useState<UserRole>("");
  const [locationChoice, setLocationChoice] = useState<LocationChoice>("");
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("");

  const [blueIc, setBlueIc] = useState<"" | "Yes" | "No">("");
  const [licenseType, setLicenseType] = useState("");
  const [criminal, setCriminal] = useState<"" | "clean" | "has_record">("");

  const [psv, setPsv] = useState<"" | "have_psv" | "no_psv">("");
  const [carAvailable, setCarAvailable] = useState<"" | "Yes" | "No">("");
  const [carModel, setCarModel] = useState("");
  const [carYear, setCarYear] = useState("");

  const [hasMotor, setHasMotor] = useState<"" | "Yes" | "No">("");
  const [motorDetails, setMotorDetails] = useState("");

  const [fullName, setFullName] = useState("");
  const [icNumber, setIcNumber] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const total = STEPS.length;

  const resetCaptcha = () => {
    setCaptchaToken(null);
  };

  const back = () => setStep((s) => Math.max(1, s - 1));
  const advance = (n: number) => setStep(Math.min(total, n));

  // ---------- validations ----------
  const personalValid =
    isValidFullName(fullName) &&
    isValidMalaysiaIC(icNumber) &&
    isValidMalaysiaPhone(phone) &&
    isValidGmail(email) &&
    !!stateVal;

  const licenseOk = (() => {
    if (!licenseType) return false;
    const list = userRole === "GrabCar" ? GRABCAR_LICENSES : GRABFOOD_LICENSES;
    return list.find((l) => l.v === licenseType)?.ok ?? false;
  })();
  const eligibilityAnswered = blueIc !== "" && licenseType !== "" && criminal !== "";
  const eligibilityHasWarning = blueIc === "No" || criminal === "has_record" || (licenseType !== "" && !licenseOk);

  const carYearValid = (() => {
    const y = Number(carYear);
    const now = new Date().getFullYear();
    return /^\d{4}$/.test(carYear) && y >= 1990 && y <= now;
  })();

  const canNext = (() => {
    if (step === 1) return personalValid && termsAccepted;
    if (step === 2) return userRole !== "";
    if (step === 3) return locationChoice !== "";
    if (step === 4) return accountStatus !== "";
    if (step === 5) return eligibilityAnswered && blueIc === "Yes";
    if (step === 6) {
      if (userRole === "GrabCar") {
        if (!psv || !carAvailable) return false;
        if (carAvailable === "Yes" && (!carModel.trim() || !carYearValid)) return false;
        return true;
      }
      return hasMotor !== "";
    }
    return true;
  })();

  const submit = async () => {
    if (!personalValid) {
      toast({ title: "Please complete your personal information.", variant: "destructive" });
      setStep(1);
      return;
    }
    if (!captchaToken) {
      toast({
        title: "Please complete the reCAPTCHA",
        description: "Verify you're not a robot to submit.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);

    {
      const { data: capData, error: capErr } = await supabase.functions.invoke("verify-recaptcha", {
        body: { token: captchaToken },
      });
      if (capErr || !capData || (capData as { success?: boolean }).success !== true) {
        toast({ title: "Captcha verification failed", description: "Please try again.", variant: "destructive" });
        resetCaptcha();
        setSubmitting(false);
        return;
      }
    }

    const eligibilityPassed = blueIc === "Yes" && licenseOk && criminal === "clean";

    const payload: Record<string, unknown> = {
      full_name: normalizeName(fullName).trim(),
      ic_number: normalizeIC(icNumber),
      email_address: normalizeEmail(email) || null,
      phone_number: phone.trim(),
      user_role: userRole,
      location_choice: locationChoice,
      state: stateVal,
      account_status: accountStatus,
      blue_ic_status: blueIc === "Yes",
      license_type: licenseType,
      criminal_record_status: criminal,
      walk_in_flag: walkIn,
      priority_status: walkIn ? "walk_in_priority" : "normal",
      eligibility_status: eligibilityPassed ? "eligible" : "rejected",
      assignment_status: "unassigned",
      customer_status: "new",
      bolt_status: "not_submitted",
      marketing_consent: marketingConsent,
      terms_accepted_at: new Date().toISOString(),
    };

    if (userRole === "GrabCar") {
      payload.psv_license_status = psv === "have_psv" ? "have_psv" : "no_psv";
      payload.has_car = carAvailable === "Yes";
      payload.car_model = carAvailable === "Yes" ? carModel.trim() || null : null;
      payload.car_year = carAvailable === "Yes" && carYear.trim() ? Number(carYear) || carYear.trim() : null;
      payload.vehicle_type = "Car";
      payload.vehicle_model = carAvailable === "Yes" ? carModel.trim() || null : null;
    } else {
      payload.has_motorcycle = hasMotor === "Yes";
      payload.motorcycle_details = motorDetails.trim() || null;
      payload.vehicle_type = "Motorcycle";
      payload.vehicle_model = motorDetails.trim() || null;
    }

    const { error } = await supabase.from("customers").insert(payload);
    setSubmitting(false);

    if (error) {
      console.error("Registration insert error:", error);
      toast({
        title: "Registration failed",
        description: error.message || "Unknown error",
        variant: "destructive",
      });
      resetCaptcha();
      return;
    }
    navigate(walkIn ? "/registration-success?walk_in=1" : "/registration-success");
  };

  const selectRole = (r: UserRole) => {
    setUserRole(r);
    setLocationChoice("");
    setAccountStatus("");
    setLicenseType("");
  };

  const summaryText = (() => {
    if (!userRole) return "";
    if (!locationChoice) return userRole;
    return `${userRole} : ${locationChoice}`;
  })();

  return (
    <div className="min-h-screen relative bg-[#050a08] text-white overflow-hidden">
      {/* Ambient dark green backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--brand)/0.18),transparent_55%),radial-gradient(ellipse_at_bottom,hsl(var(--brand)/0.10),transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#02110c_0%,#040806_100%)] pointer-events-none -z-10" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[420px] rounded-full bg-brand/20 blur-[160px] pointer-events-none" />

      {/* Header */}
      <header className="relative">
        <div className="container max-w-6xl flex items-center justify-between pt-6 pb-4">
          <Link to="/" className="flex items-center gap-3 group" aria-label="Go to homepage">
            <Logo disabled />
          </Link>
          <div className="text-right">
            <div className="text-xs uppercase tracking-[0.3em] text-white/40">Registration</div>
            <div className="font-display font-bold text-lg md:text-2xl tracking-wide text-white">
              STEP <span className="text-brand">{step}</span> OF {total}
            </div>
          </div>
        </div>

        {walkIn && (
          <div className="container max-w-6xl pb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/15 text-brand text-xs font-semibold border border-brand/40">
              <Footprints className="w-3.5 h-3.5" /> Walk-in Registration
            </span>
          </div>
        )}
      </header>

      {/* Progress tracker */}
      <div className="relative container max-w-5xl pt-6">
        <div className="relative">
          {/* connector line */}
          <div className="absolute top-6 left-0 right-0 h-[2px] bg-white/10" />
          <div
            className="absolute top-6 left-0 h-[2px] bg-gradient-to-r from-brand to-brand-glow shadow-[0_0_10px_hsl(var(--brand)/0.8)] transition-all duration-500"
            style={{ width: `${((step - 1) / (total - 1)) * 100}%` }}
          />
          <ol className="relative grid grid-cols-6 gap-1">
            {STEPS.map((s, i) => {
              const n = i + 1;
              const completed = n < step;
              const active = n === step;
              return (
                <li key={s.short} className="flex flex-col items-center">
                  <motion.div
                    initial={false}
                    animate={{ scale: active ? 1.08 : 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 backdrop-blur-sm transition-colors ${
                      completed
                        ? "bg-brand border-brand text-black shadow-[0_0_18px_hsl(var(--brand)/0.6)]"
                        : active
                          ? "bg-brand/15 border-brand text-brand shadow-[0_0_18px_hsl(var(--brand)/0.45)]"
                          : "bg-white/[0.03] border-white/15 text-white/30"
                    }`}
                  >
                    <Check className="w-5 h-5" strokeWidth={3} />
                  </motion.div>
                  <div
                    className={`mt-2 text-[10px] md:text-xs text-center uppercase tracking-wider leading-tight ${
                      active ? "text-white font-semibold" : completed ? "text-white/70" : "text-white/35"
                    }`}
                  >
                    {s.long}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Main card */}
      <main className="container max-w-5xl py-8 md:py-10 relative">
        <motion.div
          layout
          className="rounded-3xl bg-white text-slate-900 border-2 border-brand/70 shadow-[0_0_60px_-15px_hsl(var(--brand)/0.5)] overflow-hidden"
        >
          <div className="p-6 md:p-10 min-h-[460px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {step === 1 && (
                  <Step1Personal
                    fullName={fullName}
                    setFullName={setFullName}
                    icNumber={icNumber}
                    setIcNumber={setIcNumber}
                    phone={phone}
                    setPhone={setPhone}
                    email={email}
                    setEmail={setEmail}
                    stateVal={stateVal}
                    setStateVal={setStateVal}
                    termsAccepted={termsAccepted}
                    setTermsAccepted={setTermsAccepted}
                    marketingConsent={marketingConsent}
                    setMarketingConsent={setMarketingConsent}
                  />
                )}

                {step === 2 && <Step2Role userRole={userRole} selectRole={selectRole} />}

                {step === 3 && (
                  <Step3Location
                    userRole={userRole}
                    locationChoice={locationChoice}
                    setLocationChoice={setLocationChoice}
                  />
                )}

                {step === 4 && (
                  <Step4Account userRole={userRole} accountStatus={accountStatus} setAccountStatus={setAccountStatus} />
                )}

                {step === 5 && (
                  <Step5Eligibility
                    userRole={userRole}
                    blueIc={blueIc}
                    setBlueIc={setBlueIc}
                    licenseType={licenseType}
                    setLicenseType={setLicenseType}
                    criminal={criminal}
                    setCriminal={setCriminal}
                    showWarning={eligibilityHasWarning}
                  />
                )}

                {step === 6 && (
                  <Step6Vehicle
                    userRole={userRole}
                    psv={psv}
                    setPsv={setPsv}
                    carAvailable={carAvailable}
                    setCarAvailable={setCarAvailable}
                    carModel={carModel}
                    setCarModel={setCarModel}
                    carYear={carYear}
                    setCarYear={setCarYear}
                    carYearValid={carYearValid}
                    hasMotor={hasMotor}
                    setHasMotor={setHasMotor}
                    motorDetails={motorDetails}
                    setMotorDetails={setMotorDetails}
                    setCaptchaToken={setCaptchaToken}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom action bar */}
          <div className="border-t-2 border-brand/60" />
          <div className="px-6 md:px-10 py-5 bg-white flex items-center justify-between gap-3">
            <Button
              type="button"
              onClick={back}
              disabled={step === 1}
              className="h-12 px-6 rounded-full bg-black text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> BACK
            </Button>

            <div className="hidden sm:block text-sm font-semibold">
              {summaryText ? (
                <span>
                  <span className="text-brand">{summaryText.split(" : ")[0]}</span>
                  {summaryText.includes(" : ") && (
                    <span className="text-slate-500"> : {summaryText.split(" : ")[1]}</span>
                  )}
                </span>
              ) : (
                <span className="text-slate-400">Complete each step</span>
              )}
            </div>

            {step < total ? (
              <Button
                type="button"
                onClick={() => canNext && advance(step + 1)}
                disabled={!canNext}
                className="h-12 px-6 rounded-full bg-brand text-black hover:bg-brand-glow disabled:opacity-40 font-semibold shadow-[0_0_18px_hsl(var(--brand)/0.4)]"
              >
                CONTINUE <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={submit}
                disabled={submitting || !canNext || !captchaToken}
                className="h-12 px-6 rounded-full bg-brand text-black hover:bg-brand-glow disabled:opacity-40 font-semibold shadow-[0_0_18px_hsl(var(--brand)/0.4)]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    SUBMIT APPLICATION <Check className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Register;

/* ---------------- Step components ---------------- */

const SectionHeading = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div>
    <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{title}</h2>
    <p className="text-sm md:text-[15px] text-slate-600 mt-1">{subtitle}</p>
  </div>
);

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <Label className="text-[13px] font-bold text-slate-900 uppercase tracking-wide">{children}</Label>
);

const inputCls =
  "mt-2 h-12 rounded-xl bg-slate-100/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-brand focus-visible:ring-2 focus-visible:border-brand";

function Step1Personal(props: {
  fullName: string;
  setFullName: (v: string) => void;
  icNumber: string;
  setIcNumber: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  stateVal: string;
  setStateVal: (v: string) => void;
  termsAccepted: boolean;
  setTermsAccepted: (v: boolean) => void;
  marketingConsent: boolean;
  setMarketingConsent: (v: boolean) => void;
}) {
  const {
    fullName, setFullName, icNumber, setIcNumber, phone, setPhone, email, setEmail, stateVal, setStateVal,
    termsAccepted, setTermsAccepted, marketingConsent, setMarketingConsent,
  } = props;
  return (
    <div className="space-y-6">
      <SectionHeading
        title="STEP 1: PERSONAL INFORMATION"
        subtitle="Please provide your personal details. All fields are required."
      />

      <div>
        <FieldLabel>Full Name (as per IC)</FieldLabel>
        <Input
          className={`${inputCls} uppercase`}
          placeholder="Full Name (as per IC)"
          value={fullName}
          onChange={(e) => setFullName(normalizeName(e.target.value))}
          maxLength={100}
        />
        <p className={`text-xs mt-1.5 ${fullName && !isValidFullName(fullName) ? "text-red-600" : "text-slate-500"}`}>
          {fullName && !isValidFullName(fullName)
            ? FULL_NAME_ERROR_EN
            : "Name will be automatically converted to uppercase"}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <FieldLabel>IC Number (MyKad)</FieldLabel>
          <Input
            className={inputCls}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={12}
            placeholder="12-digit IC Number (e.g. 010206080894)"
            value={icNumber}
            onChange={(e) => setIcNumber(normalizeIC(e.target.value))}
          />
          <div className="flex justify-between text-xs mt-1.5">
            <span className={icNumber && !isValidMalaysiaIC(icNumber) ? "text-red-600" : "text-slate-500"}>
              {icNumber && !isValidMalaysiaIC(icNumber) ? IC_ERROR_EN : "Numbers only, no dashes"}
            </span>
            <span className="text-slate-400">{icNumber.length}/12</span>
          </div>
        </div>

        <div>
          <FieldLabel>Phone Number</FieldLabel>
          <Input
            className={inputCls}
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder={`(e.g. ${MALAYSIA_PHONE_PLACEHOLDER})`}
            value={phone}
            onChange={(e) => setPhone(sanitizeMalaysiaPhoneInput(e.target.value))}
            onPaste={(e) => {
              e.preventDefault();
              setPhone(sanitizeMalaysiaPhoneInput(e.clipboardData.getData("text")));
            }}
            maxLength={13}
          />
          <p className={`text-xs mt-1.5 ${phone && !isValidMalaysiaPhone(phone) ? "text-red-600" : "text-slate-500"}`}>
            {phone && !isValidMalaysiaPhone(phone) ? MALAYSIA_PHONE_ERROR_EN : MALAYSIA_PHONE_HELPER_EN}
          </p>
        </div>

        <div>
          <FieldLabel>Gmail Address</FieldLabel>
          <Input
            type="email"
            className={inputCls}
            placeholder="yourname@gmail.com"
            value={email}
            onChange={(e) => setEmail(normalizeEmail(e.target.value))}
            maxLength={255}
          />
          <p className={`text-xs mt-1.5 ${email && !isValidGmail(email) ? "text-red-600" : "text-slate-500"}`}>
            {email && !isValidGmail(email) ? GMAIL_ERROR_EN : "Must be a Gmail address (@gmail.com)"}
          </p>
        </div>

        <div>
          <FieldLabel>Home State</FieldLabel>
          <Select value={stateVal} onValueChange={setStateVal}>
            <SelectTrigger className={inputCls}>
              <SelectValue placeholder="— SELECT STATE —" />
            </SelectTrigger>
            <SelectContent>
              {MALAYSIAN_STATES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
        <TooltipProvider delayDuration={200}>
          <div className="flex items-start gap-3">
            <Checkbox
              id="terms-accept"
              checked={termsAccepted}
              onCheckedChange={(c) => setTermsAccepted(c === true)}
              className="mt-0.5 border-slate-400 data-[state=checked]:bg-brand data-[state=checked]:border-brand data-[state=checked]:text-black"
            />
            <Label htmlFor="terms-accept" className="text-sm leading-relaxed text-slate-700 font-normal cursor-pointer">
              I have read and agree to the{" "}
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      window.open("/terms-and-conditions", "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex items-center gap-1 text-brand underline underline-offset-2 font-semibold hover:text-brand-dark"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Terms &amp; Conditions
                  </a>
                </TooltipTrigger>
                <TooltipContent>Opens in new tab</TooltipContent>
              </Tooltip>{" "}
              and{" "}
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      window.open("/privacy-policy", "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex items-center gap-1 text-brand underline underline-offset-2 font-semibold hover:text-brand-dark"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Privacy Notice
                  </a>
                </TooltipTrigger>
                <TooltipContent>Opens in new tab</TooltipContent>
              </Tooltip>
              . <span className="text-red-600">*</span>
            </Label>
          </div>
          {!termsAccepted && (
            <p className="text-xs text-red-600 pl-7">
              You must agree to the Terms &amp; Conditions before proceeding.
            </p>
          )}

          <div className="flex items-start gap-3">
            <Checkbox
              id="marketing-consent"
              checked={marketingConsent}
              onCheckedChange={(c) => setMarketingConsent(c === true)}
              className="mt-0.5 border-slate-400 data-[state=checked]:bg-brand data-[state=checked]:border-brand data-[state=checked]:text-black"
            />
            <Label htmlFor="marketing-consent" className="text-sm leading-relaxed text-slate-700 font-normal cursor-pointer">
              I agree to receive updates, reminders, promotions, and important notifications from Grab Hub Puchong via
              WhatsApp, SMS, email, or phone call, as described in the{" "}
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="/marketing-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      window.open("/marketing-policy", "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex items-center gap-1 text-brand underline underline-offset-2 font-semibold hover:text-brand-dark"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Marketing Communication Policy
                  </a>
                </TooltipTrigger>
                <TooltipContent>Opens in new tab</TooltipContent>
              </Tooltip>
              .
            </Label>
          </div>
        </TooltipProvider>
      </div>
    </div>
  );
}

function Step2Role({ userRole, selectRole }: { userRole: UserRole; selectRole: (r: UserRole) => void }) {
  const options = [
    {
      v: "GrabCar" as const,
      icon: Car,
      t: "GRABCAR DRIVER",
      d: "Earn income by driving passengers using your own or someone else's car.",
    },
    {
      v: "GrabFood" as const,
      icon: Bike,
      t: "GRABFOOD RIDER",
      d: "Earn income by delivering food. Only Klang Valley is supported in this hub.",
    },
  ];
  return (
    <div className="space-y-6">
      <SectionHeading title="STEP 2: CHOOSE YOUR SERVICE" subtitle="Select the Grab service you want to register for" />
      <div className="grid md:grid-cols-2 gap-5">
        {options.map((o) => {
          const selected = userRole === o.v;
          return (
            <motion.button
              key={o.v}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => selectRole(o.v)}
              className={`relative text-left p-7 rounded-2xl bg-[#0e1f17] text-white min-h-[260px] flex flex-col transition-all ring-2 ${
                selected
                  ? "ring-brand shadow-[0_0_0_4px_hsl(var(--brand)/0.25),0_0_40px_hsl(var(--brand)/0.45)]"
                  : "ring-brand/30 hover:ring-brand/70"
              }`}
            >
              <o.icon className="w-12 h-12 text-brand" strokeWidth={1.6} />
              <div className="mt-auto pt-8">
                <div className="font-display font-extrabold text-3xl leading-tight whitespace-pre-line">
                  {o.t.replace(" ", "\n")}
                </div>
                <p className="text-sm text-white/80 mt-3 leading-relaxed">{o.d}</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function Step3Location(props: {
  userRole: UserRole;
  locationChoice: LocationChoice;
  setLocationChoice: (l: LocationChoice) => void;
}) {
  const { userRole, locationChoice, setLocationChoice } = props;
  const options: { v: LocationChoice; helper?: string; danger?: boolean }[] = [
    { v: "Klang Valley" },
    {
      v: "Outside Klang Valley",
      helper:
        "Apply at Grab Hub Puchong for Klang Valley only. Complete 30 trips in KL/Selangor first before operating outside Klang Valley",
    },
    { v: "Sabah & Sarawak", helper: "Please register at hub Sabah & Sarawak", danger: true },
  ];
  return (
    <div className="space-y-6">
      <SectionHeading title="STEP 3: SELECT YOUR LOCATION" subtitle="Choose the area where you will be operating." />
      <div className="grid md:grid-cols-3 gap-5">
        {options.map((o) => {
          const disabled = userRole === "GrabFood" && o.v !== "Klang Valley";
          const selected = locationChoice === o.v;
          return (
            <motion.button
              key={o.v}
              type="button"
              whileHover={!disabled ? { y: -3 } : undefined}
              whileTap={!disabled ? { scale: 0.98 } : undefined}
              disabled={disabled}
              onClick={() => !disabled && setLocationChoice(o.v)}
              className={`text-center p-6 rounded-2xl min-h-[220px] flex flex-col items-center justify-center transition-all ring-2 ${
                disabled
                  ? "bg-slate-200 text-slate-500 ring-slate-300 cursor-not-allowed"
                  : selected
                    ? "bg-[#0e1f17] text-white ring-brand shadow-[0_0_0_4px_hsl(var(--brand)/0.25),0_0_30px_hsl(var(--brand)/0.4)]"
                    : "bg-[#0e1f17] text-white ring-brand/50 hover:ring-brand"
              }`}
            >
              {disabled ? (
                o.danger ? (
                  <Ban className="w-12 h-12 text-red-500" strokeWidth={2} />
                ) : (
                  <Info className="w-12 h-12 text-red-500" strokeWidth={2} />
                )
              ) : (
                <MapPin className="w-12 h-12 text-brand" strokeWidth={2} />
              )}
              <div className="font-display font-extrabold text-xl md:text-2xl mt-4 uppercase leading-tight">{o.v}</div>
              {disabled && o.helper && (
                <p className="text-xs text-slate-600 mt-3 leading-snug max-w-[200px]">{o.helper}</p>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function Step4Account(props: {
  userRole: UserRole;
  accountStatus: AccountStatus;
  setAccountStatus: (s: AccountStatus) => void;
}) {
  const { userRole, accountStatus, setAccountStatus } = props;
  const grabFoodDisabled = userRole === "GrabFood";
  return (
    <div className="space-y-6">
      <SectionHeading title="STEP 4: ACCOUNT STATUS" subtitle="Tell us about your current Grab account status." />

      <div className="space-y-4">
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setAccountStatus("new")}
          className={`w-full text-left flex items-center gap-5 p-6 rounded-2xl bg-[#0e1f17] text-white transition-all ring-2 ${
            accountStatus === "new"
              ? "ring-brand shadow-[0_0_0_4px_hsl(var(--brand)/0.25),0_0_30px_hsl(var(--brand)/0.4)]"
              : "ring-brand/40 hover:ring-brand/80"
          }`}
        >
          <UserPlus className="w-12 h-12 text-brand shrink-0" strokeWidth={1.8} />
          <div className="flex-1">
            <div className="font-display font-extrabold text-2xl">NEW REGISTRATION</div>
            <p className="text-sm text-white/80 mt-1">I am registering with Grab for the first time.</p>
          </div>
          <div
            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
              accountStatus === "new" ? "border-brand bg-brand text-black" : "border-white/30"
            }`}
          >
            {accountStatus === "new" && <Check className="w-4 h-4" strokeWidth={3} />}
          </div>
        </motion.button>

        {grabFoodDisabled ? (
          <div className="w-full text-left flex items-center gap-5 p-6 rounded-2xl bg-slate-300 text-slate-600 ring-2 ring-slate-300 cursor-not-allowed">
            <Ban className="w-12 h-12 text-red-500 shrink-0" strokeWidth={2} />
            <div className="flex-1">
              <div className="font-display font-extrabold text-2xl">REACTIVATION NOT SUPPORTED</div>
              <p className="text-sm mt-1">
                Reactivation not supported here. Please use the Grab Driver App or visit Grab HQ.
              </p>
            </div>
          </div>
        ) : (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setAccountStatus("reactivation")}
            className={`w-full text-left flex items-center gap-5 p-6 rounded-2xl bg-[#0e1f17] text-white transition-all ring-2 ${
              accountStatus === "reactivation"
                ? "ring-brand shadow-[0_0_0_4px_hsl(var(--brand)/0.25),0_0_30px_hsl(var(--brand)/0.4)]"
                : "ring-brand/40 hover:ring-brand/80"
            }`}
          >
            <RefreshCw className="w-12 h-12 text-brand shrink-0" strokeWidth={1.8} />
            <div className="flex-1">
              <div className="font-display font-extrabold text-2xl">REACTIVATION</div>
              <p className="text-sm text-white/80 mt-1">I had a Grab account before and want to reactivate it.</p>
            </div>
            <div
              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                accountStatus === "reactivation" ? "border-brand bg-brand text-black" : "border-white/30"
              }`}
            >
              {accountStatus === "reactivation" && <Check className="w-4 h-4" strokeWidth={3} />}
            </div>
          </motion.button>
        )}
      </div>
    </div>
  );
}

function Step5Eligibility(props: {
  userRole: UserRole;
  blueIc: "" | "Yes" | "No";
  setBlueIc: (v: "Yes" | "No") => void;
  licenseType: string;
  setLicenseType: (v: string) => void;
  criminal: "" | "clean" | "has_record";
  setCriminal: (v: "clean" | "has_record") => void;
  showWarning: boolean;
}) {
  const { userRole, blueIc, setBlueIc, licenseType, setLicenseType, criminal, setCriminal, showWarning } = props;
  const licenses = userRole === "GrabCar" ? GRABCAR_LICENSES : GRABFOOD_LICENSES;
  return (
    <div className="space-y-7">
      <SectionHeading
        title="STEP 5: ELIGIBILITY CHECK"
        subtitle="Please confirm that you meet all the following requirements. All questions must be answered to proceed"
      />

      <div>
        <div className="font-bold text-slate-900">Are you a Malaysian citizen with a Blue IC?</div>
        <RadioGroup className="flex gap-8 mt-3" value={blueIc} onValueChange={(v) => setBlueIc(v as "Yes" | "No")}>
          {(["Yes", "No"] as const).map((o) => (
            <label key={o} className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
              <RadioGroupItem value={o} className="border-brand text-brand" /> {o}
            </label>
          ))}
        </RadioGroup>
        {blueIc === "No" && (
          <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            You must have Malaysian Blue IC to register.
          </div>
        )}
      </div>

      <div>
        <div className="font-bold text-slate-900">Driving License</div>
        <RadioGroup className="grid gap-2 mt-3" value={licenseType} onValueChange={setLicenseType}>
          {licenses.map((o) => (
            <label
              key={o.v}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer text-slate-800 font-medium border transition-colors ${
                licenseType === o.v ? "border-brand bg-brand/5" : "border-transparent hover:border-slate-200"
              }`}
            >
              <RadioGroupItem value={o.v} className="border-brand text-brand" /> {o.label}
            </label>
          ))}
        </RadioGroup>
      </div>

      <div>
        <div className="font-bold text-slate-900">Do you have any criminal record or issues?</div>
        <RadioGroup
          className="flex flex-col gap-2 mt-3"
          value={criminal}
          onValueChange={(v) => setCriminal(v as "clean" | "has_record")}
        >
          <label className="flex items-center gap-3 cursor-pointer text-slate-800 font-medium p-2">
            <RadioGroupItem value="clean" className="border-brand text-brand" /> NO, I am clean
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-slate-800 font-medium p-2">
            <RadioGroupItem value="has_record" className="border-brand text-brand" /> YES, I have a record
          </label>
        </RadioGroup>
      </div>

      {showWarning && blueIc === "Yes" && (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm text-amber-800">You may not be eligible. Our team will review your application.</div>
        </div>
      )}
    </div>
  );
}

function Step6Vehicle(props: {
  userRole: UserRole;
  psv: "" | "have_psv" | "no_psv";
  setPsv: (v: "have_psv" | "no_psv") => void;
  carAvailable: "" | "Yes" | "No";
  setCarAvailable: (v: "Yes" | "No") => void;
  carModel: string;
  setCarModel: (v: string) => void;
  carYear: string;
  setCarYear: (v: string) => void;
  carYearValid: boolean;
  hasMotor: "" | "Yes" | "No";
  setHasMotor: (v: "Yes" | "No") => void;
  motorDetails: string;
  setMotorDetails: (v: string) => void;
  setCaptchaToken: (token: string | null) => void;
}) {
  const {
    userRole,
    psv,
    setPsv,
    carAvailable,
    setCarAvailable,
    carModel,
    setCarModel,
    carYear,
    setCarYear,
    carYearValid,
    hasMotor,
    setHasMotor,
    motorDetails,
    setMotorDetails,
    setCaptchaToken,
  } = props;

  const captchaRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);

  useEffect(() => {
    const renderWidget = () => {
      if (!window.grecaptcha || !captchaRef.current || widgetIdRef.current !== null) return;
      try {
        widgetIdRef.current = window.grecaptcha.render(captchaRef.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          callback: (token: string) => setCaptchaToken(token),
          "expired-callback": () => setCaptchaToken(null),
          "error-callback": () => setCaptchaToken(null),
        });
      } catch {
        // already rendered
      }
    };

    if (window.grecaptcha) {
      renderWidget();
    } else {
      window.onRecaptchaLoad = renderWidget;
      const existing = document.querySelector("script[data-recaptcha]");
      if (!existing) {
        const s = document.createElement("script");
        s.src = "https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit";
        s.async = true;
        s.defer = true;
        s.setAttribute("data-recaptcha", "true");
        document.head.appendChild(s);
      }
    }

    return () => {
      try {
        window.grecaptcha?.reset(widgetIdRef.current ?? undefined);
      } catch {
        /* noop */
      }
      widgetIdRef.current = null;
      setCaptchaToken(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeading
        title={userRole === "GrabCar" ? "STEP 6: VEHICLE & PSV DETAILS" : "STEP 6: VEHICLE INFORMATION"}
        subtitle="Provide your vehicle information and PSV license status."
      />

      {userRole === "GrabCar" ? (
        <>
          <div>
            <div className="font-bold text-slate-900">Do you have a PSV (Public Service Vehicle) License?</div>
            <RadioGroup
              className="flex gap-8 mt-3"
              value={psv}
              onValueChange={(v) => setPsv(v as "have_psv" | "no_psv")}
            >
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="have_psv" className="border-brand text-brand" /> Yes
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="no_psv" className="border-brand text-brand" /> No
              </label>
            </RadioGroup>
          </div>

          <div>
            <div className="font-bold text-slate-900">Do you have a car available for GrabCar?</div>
            <RadioGroup
              className="flex gap-8 mt-3"
              value={carAvailable}
              onValueChange={(v) => setCarAvailable(v as "Yes" | "No")}
            >
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="Yes" className="border-brand text-brand" /> Yes
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="No" className="border-brand text-brand" /> No
              </label>
            </RadioGroup>
          </div>

          {carAvailable === "Yes" && (
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <FieldLabel>Car Model</FieldLabel>
                <Input
                  className={inputCls}
                  placeholder="e.g. Myvi, Saga, Wira"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Year of Manufacture / Purchase</FieldLabel>
                <Input
                  className={inputCls}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  placeholder="e.g. 2023"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
                {carYear && !carYearValid && (
                  <p className="text-xs mt-1.5 text-red-600">
                    Enter a valid 4-digit year between 1990 and {new Date().getFullYear()}.
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div>
            <div className="font-bold text-slate-900">Do you have a motorcycle?</div>
            <RadioGroup
              className="flex gap-8 mt-3"
              value={hasMotor}
              onValueChange={(v) => setHasMotor(v as "Yes" | "No")}
            >
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="Yes" className="border-brand text-brand" /> Yes
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
                <RadioGroupItem value="No" className="border-brand text-brand" /> No
              </label>
            </RadioGroup>
          </div>

          {hasMotor === "Yes" && (
            <div>
              <FieldLabel>Motorcycle details (model, cc, year) — optional</FieldLabel>
              <Input
                className={inputCls}
                placeholder="e.g. Wave, 150cc, 2024"
                value={motorDetails}
                onChange={(e) => setMotorDetails(e.target.value)}
              />
            </div>
          )}

          {hasMotor === "No" && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
              <div className="text-sm text-red-700">You need to have a motorcycle to apply as a GrabFood Rider.</div>
            </div>
          )}
        </>
      )}

      <div className="pt-2">
        <FieldLabel>
          Verification <span className="text-red-600">*</span>
        </FieldLabel>
        <div ref={captchaRef} className="mt-2" />
        <p className="text-xs text-slate-500 mt-2">Please complete the reCAPTCHA to submit your registration.</p>
      </div>
    </div>
  );
}
