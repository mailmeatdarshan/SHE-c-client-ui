"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Info,
  Lightbulb,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/cart-context";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import { useAppSelector } from "@/lib/store/hooks";
import { selectCurrentUser } from "@/lib/store/features/auth/authSlice";
import { useLogoutMutation } from "@/lib/store/services/authApi";

const SUB_NAV_ITEMS = [
  { label: "Shop All", href: "/shop" },
  { label: "Orders", href: "/orders" },
  { label: "Learn About Coatings", href: "/#learn" },
  { label: "Shade & Project Stories", href: "/#stories" },
  { label: "Wholesale", href: "/#bundles" },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = buildCurrentPathWithQuery(pathname, searchParams);
  const loginHref = buildLoginRedirectUrl(currentUrl);
  const { totalItems, openCart, openSearch, setActiveCategoryFilter } = useCart();
  const currentUser = useAppSelector(selectCurrentUser);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    try {
      await logout().unwrap();
    } catch {
      // Session state clears even if cookie/token already expired
    } finally {
      setMobileMenuOpen(false);
      router.push(loginHref);
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          >
            <span className="grid size-6 grid-cols-2 gap-0.5 rounded-md p-0.5" aria-hidden="true">
              <span className="rounded-tl-sm bg-[#1D63DC]" />
              <span className="rounded-tr-sm bg-[#F59E0B]" />
              <span className="rounded-bl-sm bg-[#EF4444]" />
              <span className="rounded-br-sm bg-[#7C3AED]" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Shri Hari Enterprises
            </span>
          </Link>

          <nav aria-label="Utility navigation" className="hidden sm:flex items-center gap-7">
            <button
              type="button"
              onClick={openSearch}
              className="flex flex-col items-center gap-1 text-white/90 transition-colors hover:text-white"
            >
              <Search className="size-4" />
              <span className="text-[10px] font-semibold tracking-wider">SEARCH</span>
            </button>

            <Link
              href="/#stories"
              className="flex flex-col items-center gap-1 text-white/90 transition-colors hover:text-white"
            >
              <Info className="size-4" />
              <span className="text-[10px] font-semibold tracking-wider">ABOUT</span>
            </Link>

            <Link
              href="/#learn"
              className="flex flex-col items-center gap-1 text-white/90 transition-colors hover:text-white"
            >
              <Lightbulb className="size-4" />
              <span className="text-[10px] font-semibold tracking-wider">LEARN</span>
            </Link>

            {currentUser ? (
              <>
                <Link
                  href="/account"
                  className="flex flex-col items-center gap-1 text-[#18B872] transition-colors hover:text-[#22d386]"
                  title={`${currentUser.firstname} ${currentUser.lastname} (${currentUser.email})`}
                >
                  <User className="size-4" />
                  <span className="max-w-[84px] truncate text-[10px] font-bold uppercase tracking-wider">
                    {currentUser.firstname}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex flex-col items-center gap-1 text-white/80 transition-colors hover:text-red-400 disabled:opacity-50"
                  title="Sign out"
                >
                  <LogOut className="size-4" />
                  <span className="text-[10px] font-semibold tracking-wider">
                    {isLoggingOut ? "..." : "LOGOUT"}
                  </span>
                </button>
              </>
            ) : (
              <Link
                href={loginHref}
                className="flex flex-col items-center gap-1 text-white/90 transition-colors hover:text-white"
              >
                <User className="size-4" />
                <span className="text-[10px] font-semibold tracking-wider">ACCOUNT</span>
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart with ${totalItems} items`}
              className="relative flex flex-col items-center gap-1 text-white/90 transition-colors hover:text-white"
            >
              <ShoppingBag className="size-4" />
              <span className="text-[10px] font-semibold tracking-wider">CART</span>
              {totalItems > 0 && (
                <span className="absolute -right-2 -top-1.5 flex size-4 items-center justify-center rounded-full bg-[#18B872] text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </nav>

          <div className="flex items-center gap-3 sm:hidden">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="p-2 text-white"
            >
              <Search className="size-5" />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label="Open cart"
              className="relative p-2 text-white"
            >
              <ShoppingBag className="size-5" />
              {totalItems > 0 && (
                <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#18B872] text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="p-2 text-white"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-neutral-100 bg-white">
        <div className="mx-auto hidden h-11 max-w-7xl items-center gap-7 px-4 sm:flex sm:px-6 lg:px-8">
          {SUB_NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => {
                if (item.label === "Shop All") setActiveCategoryFilter(null);
              }}
              className="text-xs font-medium text-neutral-800 transition-colors hover:text-[#159D63]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-3 border-t border-neutral-100 bg-white px-4 py-4 sm:hidden"
          >
            {SUB_NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-neutral-800"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={currentUser ? "/account" : loginHref}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-semibold text-neutral-800"
            >
              {currentUser
                ? `Account (${currentUser.firstname})`
                : "Account / Sign In"}
            </Link>
            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-left text-sm font-semibold text-red-600 disabled:opacity-50"
              >
                {isLoggingOut ? "Signing out..." : "Sign Out"}
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
