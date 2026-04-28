import type { FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { toast } from "sonner";

export type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

type ContactSubmitHandlerOptions = {
  form: ContactFormValues;
  setSending: (sending: boolean) => void;
  resetForm: () => void;
  successMessage: string;
  errorMessage: string;
};

export const createContactSubmitHandler =
  ({ form, setSending, resetForm, successMessage, errorMessage }: ContactSubmitHandlerOptions) =>
  async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("contact-submit", {
        body: { ...form, source: "contact" },
      });
      if (error) throw error;
      trackEvent("Contact Form Submitted");
      toast.success(successMessage);
      resetForm();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : errorMessage;
      toast.error(message);
    } finally {
      setSending(false);
    }
  };
