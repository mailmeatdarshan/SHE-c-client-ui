"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  AuthLayoutShell,
} from "@/components/auth/AuthLayoutShell";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setStatusMessage(
      `Welcome back! Sign-in UI verified for ${email.trim()}.`
    );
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
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          className={AUTH_INPUT_CLASS}
        />

        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          className={AUTH_INPUT_CLASS}
        />

        <button type="submit" className={AUTH_SUBMIT_BUTTON_CLASS}>
          SIGN IN
        </button>
      </form>

      {statusMessage && (
        <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#159D63]">
          <Check className="size-3.5 shrink-0" />
          <span>{statusMessage}</span>
        </p>
      )}

      <div className="mt-6 flex flex-col items-center space-y-3.5 text-xs text-neutral-700">
        <Link
          href="/account/register"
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
