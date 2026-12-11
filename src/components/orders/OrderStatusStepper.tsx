"use client";

import {
  Check,
  CheckCheck,
  FileCheck,
  Package,
  PackageCheck,
  Truck,
  XCircle,
} from "lucide-react";

export const ORDER_TRACKING_STEPS = [
  {
    key: "received",
    label: "Received",
    description: "We are confirming your order",
    icon: FileCheck,
  },
  {
    key: "confirmed",
    label: "Confirmed",
    description: "Your order has been confirmed",
    icon: Package,
  },
  {
    key: "prepared",
    label: "Prepared",
    description: "Packed and ready for dispatch",
    icon: PackageCheck,
  },
  {
    key: "out_for_delivery",
    label: "Out for delivery",
    description: "Shipment is on the way",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Order completed",
    icon: CheckCheck,
  },
] as const;

export interface OrderStatusStepperProps {
  /** Zero-based index of the current completed/active step (0..4). */
  activeStep?: number;
  /** Optional raw orderStatus value (handles "cancelled"). */
  orderStatus?: string;
}

export function OrderStatusStepper({
  activeStep = 0,
  orderStatus,
}: OrderStatusStepperProps) {
  if (orderStatus === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-xs text-red-700">
        <XCircle className="size-5 shrink-0 text-red-600" />
        <div>
          <p className="font-bold text-red-800">Order Cancelled</p>
          <p className="mt-0.5 text-red-700">
            This order was cancelled and will not be dispatched.
          </p>
        </div>
      </div>
    );
  }

  const clampedStep = Math.max(
    0,
    Math.min(ORDER_TRACKING_STEPS.length - 1, activeStep)
  );

  return (
    <ol
      aria-label="Order progress"
      className="flex flex-col gap-4 py-2 md:flex-row md:items-start md:justify-between md:gap-2"
    >
      {ORDER_TRACKING_STEPS.map((step, index) => {
        const Icon = step.icon;
        const isCompleted = index < clampedStep || orderStatus === "delivered";
        const isCurrent = index === clampedStep && orderStatus !== "delivered";
        const isConnectorFilled = index < clampedStep;

        return (
          <li
            key={step.key}
            className="relative flex flex-1 items-start gap-3 md:flex-col md:items-center md:text-center"
          >
            {/* Horizontal connector bar on desktop */}
            {index < ORDER_TRACKING_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`hidden md:block md:absolute md:top-5 md:left-1/2 md:h-0.5 md:w-full ${
                  isConnectorFilled ? "bg-[#159D63]" : "bg-neutral-200"
                }`}
              />
            )}

            <span
              className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                isCompleted
                  ? "border-[#159D63] bg-[#159D63] text-white"
                  : isCurrent
                    ? "border-[#1773B0] bg-[#EAF4FB] text-[#1773B0] ring-4 ring-[#1773B0]/15"
                    : "border-neutral-200 bg-white text-neutral-400"
              }`}
            >
              {isCompleted ? (
                <Check className="size-5" aria-hidden="true" />
              ) : (
                <Icon className="size-5" aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0 md:mt-2 md:px-1">
              <p
                className={`text-xs font-bold ${
                  isCompleted
                    ? "text-[#159D63]"
                    : isCurrent
                      ? "text-[#1773B0]"
                      : "text-neutral-500"
                }`}
              >
                {step.label}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                {step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
