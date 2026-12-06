export function extractAuthErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  const apiErr = err as {
    data?: { errors?: Array<{ msg?: string }>; message?: string };
    error?: string;
  };
  return (
    apiErr?.data?.errors?.[0]?.msg ||
    apiErr?.data?.message ||
    apiErr?.error ||
    fallback
  );
}
