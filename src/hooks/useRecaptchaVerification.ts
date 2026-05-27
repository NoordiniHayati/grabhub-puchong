import { useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import type { RecaptchaVerifierHandle } from "@/components/security/RecaptchaVerifier";

interface VerifyResult {
  success: boolean;
  error?: string;
}

export const useRecaptchaVerification = () => {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const widgetRef = useRef<RecaptchaVerifierHandle>(null);

  const reset = useCallback(() => {
    setCaptchaToken(null);
    widgetRef.current?.reset();
  }, []);

  const verify = useCallback(async (): Promise<VerifyResult> => {
    if (!captchaToken) {
      return { success: false, error: "Please complete the reCAPTCHA verification." };
    }
    try {
      const { data, error } = await supabase.functions.invoke("verify-recaptcha", {
        body: { token: captchaToken },
      });
      if (error || !data || (data as { success?: boolean }).success !== true) {
        widgetRef.current?.reset();
        setCaptchaToken(null);
        return { success: false, error: "reCAPTCHA verification failed. Please try again." };
      }
      return { success: true };
    } catch {
      widgetRef.current?.reset();
      setCaptchaToken(null);
      return { success: false, error: "reCAPTCHA verification failed. Please try again." };
    }
  }, [captchaToken]);

  return {
    captchaToken,
    setCaptchaToken,
    verify,
    reset,
    widgetRef,
  };
};
