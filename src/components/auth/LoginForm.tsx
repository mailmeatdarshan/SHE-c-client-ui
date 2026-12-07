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
import { useLoginMutation } from "@/lib/store/services/authApi";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : null;

  const [login, { isLoading }] = useLoginMutation();
  const currentUser = useAppSelector(selectCurrentUser);

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser && !isRedirecting) {
      router.replace(returnTo ?? "/account");
    }
  }, [currentUser, isRedirecting, returnTo, router]);

  const isSubmitting = isLoading || isRedirecting;

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !email.trim() || !password.trim()) return;

    setErrorMessage(null);
    setStatusMessage(null);

    try {
      await login({
        email: email.trim(),
        password,
      }).unwrap();

      setIsRedirecting(true);
      setStatusMessage("Signed in successfully. Redirecting...");
      router.push(returnTo ?? "/");
      router.refresh();
    } catch (err) {
      setIsRedirecting(false);
      setErrorMessage(
        extractAuthErrorMessage(err, "Invalid email or password. Please try again.")
      );
    }
  };

  const handleForgotSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setStatusMessage(
      `If an account exists for ${email.trim()}, a password reset link will be sent.`
    );
  };

  if (mode === "forgot") {
    return (
      <AuthLayoutShell
        title="Reset your password"
        subtitle="We will send you an email to reset your Shri Hari Enterprises password."
      >
        <form onSubmit={handleForgotSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            aria-label="Email"
            className={AUTH_INPUT_CLASS}
          />

          <button type="submit" className={AUTH_SUBMIT_BUTTON_CLASS}>
            SUBMIT
          </button>
        </form>

        {statusMessage && (
          <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#159D63]">
            <Check className="size-3.5 shrink-0" />
            <span>{statusMessage}</span>
          </p>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className="text-xs text-neutral-700 underline underline-offset-4 hover:text-black"
          >
            Cancel
          </button>
        </div>
      </AuthLayoutShell>
    );
  }

  return (
    <AuthLayoutShell title="Login">
      <form onSubmit={handleLoginSubmit} className="space-y-3">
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
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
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
              <span>{isRedirecting ? "REDIRECTING..." : "SIGNING IN..."}</span>
            </>
          ) : (
            <span>SIGN IN</span>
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
              ? `/account/register?returnTo=${encodeURIComponent(returnTo)}`
              : "/account/register"
          }
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Create Account
        </Link>
        <Link
          href="/shop"
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Return to Store
        </Link>
        <button
          type="button"
          onClick={() => {
            setMode("forgot");
            setStatusMessage(null);
            setErrorMessage(null);
          }}
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Forgot your password?
        </button>
        <Link
          href="/shop"
          className="underline underline-offset-4 transition-colors hover:text-black"
        >
          Manage scheduled reorders
        </Link>
      </div>
    </AuthLayoutShell>
  );
}
