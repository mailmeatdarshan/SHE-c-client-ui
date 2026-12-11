import type { CreateOrderInput, OrderDetails } from "@/lib/order-api";

export const ORDER_PAYMENT_MODE_LABELS: Record<
  CreateOrderInput["paymentMode"],
  string
> = {
  card: "Razorpay (Cards / UPI / NetBanking)",
  shop_pay: "Razorpay (Shop Pay)",
  apple_pay: "Razorpay (UPI / Instant Pay)",
  paypal: "Razorpay (Online)",
  afterpay: "Razorpay (NetBanking / NEFT)",
  cod: "Pay on Delivery (COD)",
};

export const ORDER_SHIPPING_METHOD_LABELS: Record<
  CreateOrderInput["shippingMethod"],
  string
> = {
  standard: "Standard Trade Dispatch (3–5 business days)",
  express: "Express Industrial Freight (1–2 business days)",
};

export const PAYMENT_STATUS_BADGE_CLASSES: Record<string, string> = {
  paid: "border-emerald-200 bg-emerald-50 text-[#159D63]",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  failed: "border-red-200 bg-red-50 text-red-700",
};

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatOrderDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function extractOrderCustomerInfo(
  order: OrderDetails | undefined,
  fallbackUser?: { firstname?: string; lastname?: string; email?: string } | null
): { name: string; email: string } {
  const customerObj =
    order && typeof order.customerId === "object" ? order.customerId : null;

  const name = customerObj
    ? `${customerObj.firstName ?? ""} ${customerObj.lastName ?? ""}`.trim()
    : `${fallbackUser?.firstname ?? ""} ${fallbackUser?.lastname ?? ""}`.trim();

  const email = customerObj?.email || fallbackUser?.email || "";
  return { name, email };
}
