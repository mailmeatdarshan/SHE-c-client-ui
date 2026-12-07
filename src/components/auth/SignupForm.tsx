"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import {
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  AuthLayoutShell,
} from "@/components/auth/AuthLayoutShell";
import { extractAuthErrorMessage } from "@/lib/auth-errors";
import { selectCurrentUser } from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useRegisterMutation } from "@/lib/store/services/authApi";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : null;

  const [registerUser, { isLoading }] = useRegisterMutation();
  const currentUser = useAppSelector(selectCurrentUser);

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isSubmitting = isLoading || isRedirecting;

  useEffect(() => {
    if (currentUser && !isRedirecting) {
      router.replace(returnTo ?? "/account");
    }
  }, [currentUser, isRedirecting, returnTo, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedFirst = firstname.trim();
    const trimmedLast = lastname.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirst || !trimmedLast || !trimmedEmail || !password) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);

    try {
      await registerUser({
        firstname: trimmedFirst,
        lastname: trimmedLast,
        email: trimmedEmail,
        password,
      }).unwrap();

      setIsRedirecting(true);
      setStatusMessage("Account created! Signing you in...");
      router.push(returnTo ?? "/");
      router.refresh();
    } catch (err) {
      setIsRedirecting(false);
      setErrorMessage(
        extractAuthErrorMessage(err, "Unable to create account. Please try again.")
      );
    }
  };

  return (
    <AuthLayoutShell title="Create Account">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          required
          disabled={isSubmitting}
          autoComplete="given-name"
          value={firstname}
          onChange={(e) => setFirstname(e.target.value)}
          placeholder="First Name"
          aria-label="First Name"
          className={`${AUTH_INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
        />

        <input
          type="text"
          required
          disabled={isSubmitting}
          autoComplete="family-name"
          value={lastname}
          onChange={(e) => setLastname(e.target.value)}
          placeholder="Last Name"
          aria-label="Last Name"
          className={`${AUTH_INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
        />

        <input
          type="email"
          required
          disabled={isSubmitting}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          className={`${AUTH_INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
        />

        <input
          type="password"
          required
          disabled={isSubmitting}
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min. 8 characters)"
          aria-label="Password"
          className={`${AUTH_INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className={`${AUTH_SUBMIT_BUTTON_CLASS} inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-75`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              <span>
                {isRedirecting ? "REDIRECTING..." : "CREATING ACCOUNT..."}
              </span>
            </>
          ) : (
            <span>CREATE</span>
          )}
        </button>
      </form>

      {errorMessage && (
        <p
          role="alert"
          className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-red-600"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}

      {statusMessage && (
        <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#159D63]">
          <Check className="size-3.5 shrink-0" />
          <span>{statusMessage}</span>
        </p>
      )}

      <div className="mt-6 flex flex-col items-center space-y-3.5 text-xs text-neutral-700">
        <Link
          href={
            returnTo
              ? `/account/login?returnTo=${encodeURIComponent(returnTo)}`
              : "/account/login"
          }
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Already have an account? Sign In
        </Link>
        <Link
          href="/shop"
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Return to Store
        </Link>
      </div>
    </AuthLayoutShell>
  );
}
