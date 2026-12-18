"use client";

import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useRef, useState } from "react";
import { BACKEND_API_URL } from "@/lib/catalog-api";

type FieldName = "fullName" | "email" | "subject" | "message";

interface FormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isUrgent: boolean;
  website: string; // Honeypot field for bot filtering
}

type TouchedMap = Partial<Record<FieldName, boolean>>;
type ErrorMap = Partial<Record<FieldName, string>>;

const EMAIL_REGEX =
  /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/;

const INITIAL_VALUES: FormValues = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
  isUrgent: false,
  website: "",
};

function validateField(name: FieldName, value: string): string {
  const trimmed = value.trim();

  switch (name) {
    case "fullName":
      if (trimmed.length > 120) {
        return "Full name must be 120 characters or fewer.";
      }
      return "";
    case "email":
      if (!trimmed) {
        return "Please enter your email address.";
      }
      if (trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) {
        return "Enter an email address in the format you@example.com.";
      }
      return "";
    case "subject":
      if (!trimmed) {
        return "Please enter a subject for your inquiry.";
      }
      if (trimmed.length > 200) {
        return "Subject must be 200 characters or fewer.";
      }
      return "";
    case "message":
      if (!trimmed) {
        return "Please enter your message.";
      }
      if (trimmed.length < 5) {
        return "Please enter at least 5 characters so our team can assist you.";
      }
      if (trimmed.length > 3000) {
        return "Message must be 3,000 characters or fewer.";
      }
      return "";
  }
}

export function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<TouchedMap>({});
  const [errors, setErrors] = useState<ErrorMap>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const handleFieldChange = (name: FieldName, nextValue: string) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (submitStatus?.type === "error") {
      setSubmitStatus(null);
    }

    // Clear error immediately once fixed; re-validate live only if already flagged
    if (errors[name]) {
      const nextErr = validateField(name, nextValue);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleFieldBlur = (name: FieldName) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const nextErr = validateField(name, values[name]);
    setErrors((prev) => ({ ...prev, [name]: nextErr }));
  };

  const focusFirstInvalid = (nextErrors: ErrorMap) => {
    const order: { key: FieldName; ref: { current: HTMLElement | null } }[] = [
      { key: "fullName", ref: nameRef },
      { key: "email", ref: emailRef },
      { key: "subject", ref: subjectRef },
      { key: "message", ref: messageRef },
    ];
    for (const item of order) {
      if (nextErrors[item.key]) {
        item.ref.current?.focus();
        break;
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextTouched: TouchedMap = {
      fullName: true,
      email: true,
      subject: true,
      message: true,
    };
    const nextErrors: ErrorMap = {
      fullName: validateField("fullName", values.fullName),
      email: validateField("email", values.email),
      subject: validateField("subject", values.subject),
      message: validateField("message", values.message),
    };

    setTouched(nextTouched);
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      focusFirstInvalid(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const res = await fetch(`${BACKEND_API_URL}/api/order/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          isUrgent: values.isUrgent,
          website: values.website,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        message?: string;
        errors?: Array<{ msg?: string }>;
      } | null;

      if (!res.ok) {
        const errorText =
          data?.errors?.[0]?.msg ||
          data?.message ||
          "We could not send your message right now. Please try again or email shriharienterprises.operations@gmail.com.";
        setSubmitStatus({ type: "error", text: errorText });
        return;
      }

      setValues(INITIAL_VALUES);
      setTouched({});
      setErrors({});
      setSubmitStatus({
        type: "success",
        text:
          data?.message ||
          "Message sent! Thank you for reaching out — our team will reply soon.",
      });
    } catch {
      setSubmitStatus({
        type: "error",
        text: "Network error while sending your message. Please try again or email shriharienterprises.operations@gmail.com.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const showError = (name: FieldName) =>
    Boolean(touched[name] && errors[name]);

  const inputBaseClass =
    "mt-1 w-full min-h-[48px] rounded-[4px] border bg-white px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";

  return (
    <form
      onSubmit={handleSubmit}
      method="POST"
      noValidate
      aria-labelledby="contact-form-heading"
      className="mx-auto mt-10 w-full max-w-[460px]"
    >
      {/* Hidden honeypot input ignored by keyboard and assistive technology */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field blank</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, website: e.target.value }))
          }
        />
      </div>

      {submitStatus && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-6 flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm ${
            submitStatus.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {submitStatus.type === "success" ? (
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-[#18B872]"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
          )}
          <span>{submitStatus.text}</span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label
            htmlFor="contact-full-name"
            className="block text-xs font-semibold text-neutral-700"
          >
            Full Name
          </label>
          <input
            ref={nameRef}
            id="contact-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            maxLength={120}
            placeholder="Full Name"
            value={values.fullName}
            onChange={(e) => handleFieldChange("fullName", e.target.value)}
            onBlur={() => handleFieldBlur("fullName")}
            aria-invalid={showError("fullName")}
            aria-describedby={
              showError("fullName") ? "contact-full-name-error" : undefined
            }
            className={`${inputBaseClass} ${
              showError("fullName")
                ? "border-red-600 bg-red-50/40"
                : "border-neutral-300"
            }`}
          />
          {showError("fullName") && (
            <p
              id="contact-full-name-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-neutral-700"
          >
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            maxLength={254}
            placeholder="Enter your email *"
            value={values.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            onBlur={() => handleFieldBlur("email")}
            aria-invalid={showError("email")}
            aria-describedby={
              showError("email") ? "contact-email-error" : undefined
            }
            className={`${inputBaseClass} ${
              showError("email")
                ? "border-red-600 bg-red-50/40"
                : "border-neutral-300"
            }`}
          />
          {showError("email") && (
            <p
              id="contact-email-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold text-neutral-700"
          >
            Subject <span aria-hidden="true">*</span>
          </label>
          <input
            ref={subjectRef}
            id="contact-subject"
            name="subject"
            type="text"
            required
            enterKeyHint="next"
            maxLength={200}
            placeholder="Subject *"
            value={values.subject}
            onChange={(e) => handleFieldChange("subject", e.target.value)}
            onBlur={() => handleFieldBlur("subject")}
            aria-invalid={showError("subject")}
            aria-describedby={
              showError("subject") ? "contact-subject-error" : undefined
            }
            className={`${inputBaseClass} ${
              showError("subject")
                ? "border-red-600 bg-red-50/40"
                : "border-neutral-300"
            }`}
          />
          {showError("subject") && (
            <p
              id="contact-subject-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.subject}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-semibold text-neutral-700"
          >
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            ref={messageRef}
            id="contact-message"
            name="message"
            required
            rows={4}
            minLength={5}
            maxLength={3000}
            placeholder="Message *"
            value={values.message}
            onChange={(e) => handleFieldChange("message", e.target.value)}
            onBlur={() => handleFieldBlur("message")}
            aria-invalid={showError("message")}
            aria-describedby={
              showError("message") ? "contact-message-error" : undefined
            }
            className={`${inputBaseClass} resize-y ${
              showError("message")
                ? "border-red-600 bg-red-50/40"
                : "border-neutral-300"
            }`}
          />
          {showError("message") && (
            <p
              id="contact-message-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.message}</span>
            </p>
          )}
        </div>

        <div className="pt-1">
          <p className="text-sm font-bold text-neutral-900">Optional</p>
          <div className="mt-2 flex items-center gap-2.5">
            <input
              id="contact-urgent"
              name="isUrgent"
              type="checkbox"
              checked={values.isUrgent}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, isUrgent: e.target.checked }))
              }
              className="size-4 cursor-pointer rounded border-neutral-400 accent-[#18B872] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            />
            <label
              htmlFor="contact-urgent"
              className="cursor-pointer py-1 text-sm text-neutral-700"
            >
              This is urgent
            </label>
          </div>
        </div>
      </div>

      <div className="mt-7 flex justify-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#18B872] px-9 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#149e62] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <span>{isSubmitting ? "Sending..." : "Send"}</span>
          <span
            className="flex size-5 items-center justify-center rounded-full bg-white text-[#18B872]"
            aria-hidden="true"
          >
            <ArrowRight className="size-3.5 stroke-[2.5]" />
          </span>
        </button>
      </div>

      <p className="mt-7 text-center text-xs italic text-neutral-600">
        Fields marked with an asterisk (*) are required.
      </p>
    </form>
  );
}
