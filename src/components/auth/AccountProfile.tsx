"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Shield, User } from "lucide-react";
import { AuthLayoutShell } from "@/components/auth/AuthLayoutShell";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";

export function AccountProfile() {
  const router = useRouter();
  const currentUser = useAppSelector(selectCurrentUser);
  const isInitialized = useAppSelector(selectIsAuthInitialized);

  useEffect(() => {
    if (isInitialized && !currentUser) {
      router.replace("/account/login");
    }
  }, [currentUser, isInitialized, router]);

  if (!isInitialized || !currentUser) {
    return (
      <AuthLayoutShell title="My Account">
        <p className="text-xs text-neutral-500">Checking your session...</p>
      </AuthLayoutShell>
    );
  }

  return (
    <AuthLayoutShell
      title={`Welcome, ${currentUser.firstname}`}
      subtitle="Your Shri Hari Enterprises account session is active."
    >
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-left text-xs">
        <div className="flex items-center gap-2.5 text-neutral-800">
          <User className="size-4 shrink-0 text-[#159D63]" />
          <span className="font-bold">
            {currentUser.firstname} {currentUser.lastname}
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-neutral-700">
          <Mail className="size-4 shrink-0 text-[#159D63]" />
          <span className="truncate">{currentUser.email}</span>
        </div>
        <div className="flex items-center gap-2.5 text-neutral-700">
          <Shield className="size-4 shrink-0 text-[#159D63]" />
          <span className="capitalize">Role: {currentUser.role}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center space-y-3 text-xs text-neutral-700">
        <Link
          href="/shop"
          className="inline-flex w-full items-center justify-center rounded-[3px] bg-[#10B971] py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0D9D5F]"
        >
          BROWSE CATALOG
        </Link>
      </div>
    </AuthLayoutShell>
  );
}
