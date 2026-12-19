"use client";

import { useState } from "react";
import { Check, Info, Link2 } from "lucide-react";

interface StoryDisclaimerProps {
  text: string;
}

export function StoryDisclaimer({ text }: StoryDisclaimerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-3 flex flex-col items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 underline decoration-neutral-400 underline-offset-4 transition-colors hover:text-neutral-900"
      >
        <Info className="size-3.5" />
        <span>Technical note</span>
      </button>

      {open && (
        <p className="mt-3 max-w-xl rounded-xl border border-neutral-200 bg-white px-4 py-3 text-center text-xs leading-relaxed text-neutral-600 shadow-xs">
          {text}
        </p>
      )}
    </div>
  );
}

interface StoryShareBarProps {
  title: string;
  slug: string;
}

export function StoryShareBar({ title, slug }: StoryShareBarProps) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/stories/${slug}`;
    }
    return `https://shriharienterprises.shop/stories/${slug}`;
  };

  const handleShareFacebook = () => {
    const url = encodeURIComponent(getShareUrl());
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleShareX = () => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(title);
    window.open(
      `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback no-op if clipboard API unavailable
    }
  };

  return (
    <div className="mt-12 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      <button
        type="button"
        onClick={handleShareFacebook}
        aria-label="Share on Facebook"
        className="flex h-10 items-center justify-center rounded-sm bg-[#1877F2] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90"
      >
        <svg
          className="size-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V11H7v3h3v8h3.5Z" />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleShareX}
        aria-label="Share on X"
        className="flex h-10 items-center justify-center rounded-sm bg-[#111111] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90"
      >
        <svg
          className="size-3.5"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="flex h-10 items-center justify-center gap-2 rounded-sm bg-[#18B872] px-4 text-xs font-bold text-white transition-colors hover:bg-[#149F62]"
      >
        {copied ? (
          <>
            <Check className="size-3.5" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Link2 className="size-3.5" />
            <span>Copy link</span>
          </>
        )}
      </button>
    </div>
  );
}
