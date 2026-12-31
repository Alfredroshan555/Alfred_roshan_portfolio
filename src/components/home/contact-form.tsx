"use client";

import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/cn";
import {
  sendContactMessage,
  type ContactMessage,
} from "@/lib/send-contact-message";

const inputClass =
  "w-full rounded-md border border-line-strong bg-bg px-3.5 py-3 text-15 text-ink outline-none transition duration-150 focus:border-ink focus:bg-surface focus:shadow-[0_0_0_4px_var(--accent-soft)]";

interface FieldProps {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

function Field({ label, error, className, children }: FieldProps) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-14 font-medium text-ink">{label}</span>
      {children}
      {error && <span className="text-13 text-ink">{error}</span>}
    </label>
  );
}

export function ContactForm() {
  const { theme } = useTheme();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactMessage>();

  const onSubmit = async (message: ContactMessage) => {
    try {
      await sendContactMessage(message);
      toast.success("Thanks! Your message is on its way.");
      reset();
    } catch (error) {
      console.error("The contact form could not be sent", error);
      toast.error("Couldn't send the message. Please email me directly.");
    }
  };

  return (
    <>
      <ToastContainer position="bottom-right" theme={theme} />
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-4 rounded-lg border border-line bg-surface p-6 lg:grid-cols-2 lg:p-9"
      >
        <Field label="Name" error={errors.form_name?.message}>
          <input
            type="text"
            autoComplete="name"
            className={inputClass}
            {...register("form_name", { required: "Name is required" })}
          />
        </Field>
        <Field label="Email" error={errors.reply_to?.message}>
          <input
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register("reply_to", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Enter a valid email",
              },
            })}
          />
        </Field>
        <Field label="Phone" error={errors.phone_number?.message}>
          <input
            type="tel"
            autoComplete="tel"
            className={inputClass}
            {...register("phone_number", {
              required: "Phone number is required",
              minLength: { value: 8, message: "Enter a valid phone number" },
            })}
          />
        </Field>
        <Field label="Subject" error={errors.subject?.message}>
          <input
            type="text"
            className={inputClass}
            {...register("subject", {
              required: "Subject is required",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
          />
        </Field>
        <Field
          label="Message"
          error={errors.message?.message}
          className="col-span-full"
        >
          <textarea
            rows={5}
            className={cn(inputClass, "min-h-30 resize-y")}
            {...register("message", {
              required: "Message is required",
              minLength: { value: 20, message: "At least 20 characters" },
              maxLength: { value: 500, message: "500 characters max" },
            })}
          />
        </Field>
        <Button type="submit" className="justify-self-start" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </form>
    </>
  );
}
