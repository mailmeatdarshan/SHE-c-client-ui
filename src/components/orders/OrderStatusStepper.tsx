"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  CheckCheck,
  FileCheck,
  Package,
  PackageCheck,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { fetchOrderStatus } from "@/lib/order-api";
import { connectUserSocket, type OrderSocketEvent } from "@/lib/socket";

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

export const ORDER_STATUS_STEP_MAP: Record<string, number> = {
  received: 0,
  confirmed: 1,
  prepared: 2,
  preparing: 2,
  out_for_delivery: 3,
  delivered: 4,
};

export function getOrderStepIndex(orderStatus?: string): number {
  if (!orderStatus) return 0;
  return ORDER_STATUS_STEP_MAP[orderStatus] ?? 0;
}

const POLL_INTERVAL_MS = 30_000;

export interface OrderStatusStepperProps {
  /** Zero-based index override; defaults cleanly from orderStatus. */
  activeStep?: number;
  /** Current orderStatus string (supports "cancelled"). */
  orderStatus?: string;
}

export function OrderStatusStepper({
  activeStep,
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

  const resolvedStep = activeStep ?? getOrderStepIndex(orderStatus);
  const clampedStep = Math.max(
    0,
    Math.min(ORDER_TRACKING_STEPS.length - 1, resolvedStep)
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
            {index < ORDER_TRACKING_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`hidden md:block md:absolute md:top-5 md:left-1/2 md:h-0.5 md:w-full transition-colors duration-300 ${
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

export interface LiveOrderStatusStepperProps {
  orderId: string;
  initialStatus: string;
}

/**
 * Programmatically advances the order tracking stepper by polling
 * GET /orders/:orderId?fields=orderStatus every 30s until terminal state.
 */
export function LiveOrderStatusStepper({
  orderId,
  initialStatus,
}: LiveOrderStatusStepperProps) {
  const queryClient = useQueryClient();

  const { data, isFetching, refetch } = useQuery({
    queryKey: ["order-status", orderId],
    queryFn: () => fetchOrderStatus(orderId),
    initialData: { _id: orderId, orderStatus: initialStatus },
    refetchInterval: (query) => {
      const status = query.state.data?.orderStatus;
      return status === "delivered" || status === "cancelled"
        ? false
        : POLL_INTERVAL_MS;
    },
  });

  const liveStatus = data?.orderStatus ?? initialStatus;
  const isTerminal = liveStatus === "delivered" || liveStatus === "cancelled";
  const currentStepIndex = getOrderStepIndex(liveStatus);

  useEffect(() => {
    if (!orderId || isTerminal) return;

    const socket = connectUserSocket();
    const handleOrderUpdate = (event: OrderSocketEvent) => {
      if (event.data?._id !== orderId) return;

      if (typeof event.data.orderStatus === "string") {
        queryClient.setQueryData(["order-status", orderId], {
          _id: orderId,
          orderStatus: event.data.orderStatus,
        });
      }
      void queryClient.invalidateQueries({ queryKey: ["order-details", orderId] });
    };

    socket.on("order-update", handleOrderUpdate);
    return () => {
      socket.off("order-update", handleOrderUpdate);
    };
  }, [isTerminal, orderId, queryClient]);

  return (
    <div className="space-y-4">
      <OrderStatusStepper
        activeStep={currentStepIndex}
        orderStatus={liveStatus}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[11px] text-neutral-500">
        <span>
          {isTerminal
            ? `Status: ${liveStatus.replace(/_/g, " ")}`
            : "Live tracking active · updates in real time"}
        </span>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 font-semibold text-[#1773B0] hover:underline disabled:opacity-50"
        >
          <RefreshCw className={`size-3 ${isFetching ? "animate-spin" : ""}`} />
          {isFetching ? "Refreshing..." : "Refresh status"}
        </button>
      </div>
    </div>
  );
}
