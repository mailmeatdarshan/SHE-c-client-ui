"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section
      id="newsletter"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-black px-6 py-7 text-white sm:px-10 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-base font-bold sm:text-lg">
            Join Shri Hari&apos;s Shade &amp; Technical Dispatch
          </h2>
          <p className="mt-1 text-xs text-neutral-400">
            We&apos;ll send you new shade cards, technical guides, and dealer-direct bulk offers.
          </p>
        </div>

        {submitted ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-[#18B872]/20 px-5 py-2.5 text-xs font-semibold text-[#5EEAD4]">
            <Check className="size-4 text-[#18B872]" />
            <span>Subscribed! Check your inbox for our latest shade card.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              aria-label="Email address"
              className="h-11 w-full rounded-full bg-[#333436] px-5 text-xs text-white outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-[#18B872] sm:w-64"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-[#18B872] px-6 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#149F62]"
            >
              <span>SUBMIT</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#18B872]">
                <ArrowRight className="size-3.5" />
              </span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
