/** Build a relative path preserving any active query parameters. */
export function buildCurrentPathWithQuery(
  pathname: string,
  searchParams: { toString(): string }
): string {
  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** Validate an internal returnTo path and prevent open redirects. */
export function sanitizeReturnTo(rawReturnTo: string | null): string | null {
  if (
    rawReturnTo &&
    rawReturnTo.startsWith("/") &&
    !rawReturnTo.startsWith("//")
  ) {
    return rawReturnTo;
  }
  return null;
}

/** Build the login route preserving returnTo when redirecting from another page. */
export function buildLoginRedirectUrl(returnTo?: string | null): string {
  const safeTarget = sanitizeReturnTo(returnTo ?? null);
  if (
    safeTarget &&
    !safeTarget.startsWith("/account/login") &&
    !safeTarget.startsWith("/account/register")
  ) {
    return `/account/login?returnTo=${encodeURIComponent(safeTarget)}`;
  }
  return "/account/login";
}
