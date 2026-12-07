export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 250;
export const EXPRESS_SHIPPING_FEE = 499;
export const GST_TAX_RATE = 0.18;

export interface OrderSummaryInput {
  subtotal: number;
  bulkDiscount: number;
  couponDiscountPercent: number;
  hasAddress: boolean;
  shippingMethod: "standard" | "express";
}

export interface CalculatedOrderSummary {
  subtotal: number;
  bulkDiscount: number;
  couponDiscount: number;
  totalDiscount: number;
  discountedSubtotal: number;
  shippingCost: number;
  taxAmount: number;
  grandTotal: number;
  isFreeStandardShipping: boolean;
}

/** Calculate full checkout breakdown including bulk savings, coupon discount, shipping, and 18% GST. */
export function calculateOrderSummary({
  subtotal,
  bulkDiscount,
  couponDiscountPercent,
  hasAddress,
  shippingMethod,
}: OrderSummaryInput): CalculatedOrderSummary {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  const safeBulk = Math.min(safeSubtotal, Math.max(0, Math.round(bulkDiscount)));
  const afterBulk = Math.max(0, safeSubtotal - safeBulk);

  const safeCouponPercent = Math.min(100, Math.max(0, couponDiscountPercent));
  const couponDiscount = Math.round((afterBulk * safeCouponPercent) / 100);
  const totalDiscount = Math.min(safeSubtotal, safeBulk + couponDiscount);
  const discountedSubtotal = Math.max(0, safeSubtotal - totalDiscount);

  const isFreeStandardShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = !hasAddress
    ? 0
    : shippingMethod === "express"
      ? EXPRESS_SHIPPING_FEE
      : isFreeStandardShipping
        ? 0
        : STANDARD_SHIPPING_FEE;

  const taxAmount = Math.round(discountedSubtotal * GST_TAX_RATE);
  const grandTotal = Math.max(0, discountedSubtotal + shippingCost + taxAmount);

  return {
    subtotal: safeSubtotal,
    bulkDiscount: safeBulk,
    couponDiscount,
    totalDiscount,
    discountedSubtotal,
    shippingCost,
    taxAmount,
    grandTotal,
    isFreeStandardShipping,
  };
}
