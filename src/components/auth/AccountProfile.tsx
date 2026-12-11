"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogOut, Mail, Shield, User } from "lucide-react";
import { AuthLayoutShell } from "@/components/auth/AuthLayoutShell";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useLogoutMutation } from "@/lib/store/services/authApi";

export function AccountProfile() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginHref = buildLoginRedirectUrl(
    buildCurrentPathWithQuery(pathname, searchParams)
  );
  const currentUser = useAppSelector(selectCurrentUser);
  const isInitialized = useAppSelector(selectIsAuthInitialized);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  useEffect(() => {
    if (isInitialized && !currentUser) {
      router.replace(loginHref);
    }
  }, [currentUser, isInitialized, loginHref, router]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    try {
      await logout().unwrap();
    } catch {
      // Session state is cleared via authSlice/authApi even if token already expired
    } finally {
      router.replace(loginHref);
      router.refresh();
    }
  };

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
          href="/orders"
          className="inline-flex w-full items-center justify-center rounded-[3px] bg-[#10B971] py-2.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0D9D5F]"
        >
          MY ORDERS
        </Link>

        <Link
          href="/shop"
          className="inline-flex w-full items-center justify-center rounded-[3px] border border-neutral-300 bg-white py-2.5 text-[11px] font-bold uppercase tracking-wider text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          BROWSE CATALOG
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] border border-neutral-300 bg-white py-2.5 text-[11px] font-bold uppercase tracking-wider text-neutral-800 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              <span>SIGNING OUT...</span>
            </>
          ) : (
            <>
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>SIGN OUT</span>
            </>
          )}
        </button>
      </div>
    </AuthLayoutShell>
  );
}
