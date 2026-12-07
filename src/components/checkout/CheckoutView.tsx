"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { CustomerForm } from "@/components/checkout/CustomerForm";
import {
  buildCurrentPathWithQuery,
  buildLoginRedirectUrl,
} from "@/lib/auth-redirect";
import { fetchOrderCustomer } from "@/lib/order-api";
import {
  selectCurrentUser,
  selectIsAuthInitialized,
} from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import { useGetSelfQuery } from "@/lib/store/services/authApi";

export function CheckoutView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginRedirectUrl = buildLoginRedirectUrl(
    buildCurrentPathWithQuery(pathname, searchParams)
  );
  const currentUser = useAppSelector(selectCurrentUser);
  const isAuthInitialized = useAppSelector(selectIsAuthInitialized);

  const { data: fetchedAuthUser, isFetching: isAuthFetching } = useGetSelfQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  );

  const authUser = fetchedAuthUser ?? currentUser;

  useEffect(() => {
    if (isAuthInitialized && !isAuthFetching && !authUser) {
      router.replace(loginRedirectUrl);
    }
  }, [authUser, isAuthFetching, isAuthInitialized, loginRedirectUrl, router]);

  // Fetch customer profile & saved addresses from order-service via TanStack Query
  const {
    data: orderCustomer,
    isLoading: isCustomerLoading,
    isError: isCustomerError,
    error: customerError,
    refetch: refetchCustomer,
  } = useQuery({
    queryKey: ["order-customer", authUser?.id],
    queryFn: fetchOrderCustomer,
    enabled: Boolean(authUser),
  });

  if (!isAuthInitialized || isAuthFetching || !authUser || isCustomerLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-4 text-center">
        <Loader2 className="size-7 animate-spin text-[#1773B0]" />
        <p className="text-sm font-semibold text-neutral-800">
          Verifying session &amp; loading customer details...
        </p>
      </div>
    );
  }

  if (isCustomerError || !orderCustomer) {
    const message =
      customerError instanceof Error
        ? customerError.message
        : "Unable to load customer details from order service.";
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center">
        <AlertCircle className="size-8 text-red-600" />
        <div className="max-w-md space-y-1">
          <h1 className="text-base font-bold text-neutral-900">
            Could not load customer checkout profile
          </h1>
          <p className="text-xs text-neutral-600">{message}</p>
        </div>
        <button
          type="button"
          onClick={() => void refetchCustomer()}
          className="inline-flex items-center gap-2 rounded-md bg-[#1773B0] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#136094]"
        >
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <CustomerForm
      key={orderCustomer._id}
      customer={orderCustomer}
      userRole={authUser.role}
      loginRedirectUrl={loginRedirectUrl}
    />
  );
}
