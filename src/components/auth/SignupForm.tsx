"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  AUTH_INPUT_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  AuthLayoutShell,
} from "@/components/auth/AuthLayoutShell";

export function SignupForm() {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [createdAccount, setCreatedAccount] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firstname.trim() || !lastname.trim() || !email.trim() || !password.trim()) {
      return;
    }
    setCreatedAccount(true);
  };

  return (
    <AuthLayoutShell title="Create Account">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          required
          autoComplete="given-name"
          value={firstname}
          onChange={(e) => setFirstname(e.target.value)}
          placeholder="First Name"
          aria-label="First Name"
          className={AUTH_INPUT_CLASS}
        />

        <input
          type="text"
          required
          autoComplete="family-name"
          value={lastname}
          onChange={(e) => setLastname(e.target.value)}
          placeholder="Last Name"
          aria-label="Last Name"
          className={AUTH_INPUT_CLASS}
        />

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
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          className={AUTH_INPUT_CLASS}
        />

        <button type="submit" className={AUTH_SUBMIT_BUTTON_CLASS}>
          CREATE
        </button>
      </form>

      {createdAccount && (
        <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#159D63]">
          <Check className="size-3.5 shrink-0" />
          <span>
            Account ready for {firstname.trim()} {lastname.trim()} ({email.trim()}).
          </span>
        </p>
      )}

      <div className="mt-6 flex flex-col items-center space-y-3.5 text-xs text-neutral-700">
        <Link
          href="/account/login"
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
