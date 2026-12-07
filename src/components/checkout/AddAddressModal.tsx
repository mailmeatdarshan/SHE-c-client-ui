"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, MapPin, X } from "lucide-react";
import { addCustomerAddress, type OrderCustomer } from "@/lib/order-api";

export interface AddAddressModalProps {
  isOpen: boolean;
  customerId: string;
  onClose: () => void;
  onAddressAdded: (updatedCustomer: OrderCustomer) => void;
}

export function AddAddressModal({
  isOpen,
  customerId,
  onClose,
  onAddressAdded,
}: AddAddressModalProps) {
  const queryClient = useQueryClient();
  const [addressText, setAddressText] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { mutateAsync, isPending, error, reset } = useMutation({
    mutationFn: addCustomerAddress,
    onSuccess: async (updatedCustomer) => {
      queryClient.setQueryData(
        ["order-customer", updatedCustomer.userId],
        updatedCustomer
      );
      await queryClient.invalidateQueries({ queryKey: ["order-customer"] });
    },
  });

  const handleClose = useCallback(() => {
    if (isPending) return;
    setValidationError(null);
    reset();
    onClose();
  }, [isPending, onClose, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const trimmed = addressText.trim();
    if (!trimmed) {
      setValidationError("Please enter a complete delivery address.");
      return;
    }

    setValidationError(null);
    try {
      const updatedCustomer = await mutateAsync({
        customerId,
        address: trimmed,
        isDefault,
      });
      setAddressText("");
      setIsDefault(false);
      onAddressAdded(updatedCustomer);
      onClose();
    } catch {
      // Mutation error state is displayed below
    }
  };

  const apiErrorMessage =
    error instanceof Error ? error.message : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-address-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-[#1773B0]" />
            <h3
              id="add-address-title"
              className="text-base font-bold text-neutral-900"
            >
              Add New Address
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            aria-label="Close modal"
            className="rounded-md p-1 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="new-customer-address"
              className="block text-xs font-semibold text-neutral-700"
            >
              Full Delivery Address
            </label>
            <textarea
              id="new-customer-address"
              rows={3}
              required
              disabled={isPending}
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
              placeholder="Plot / House No., Street, Landmark, City, State, PIN Code"
              className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-[#1773B0] focus:ring-1 focus:ring-[#1773B0] disabled:opacity-60"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-700 select-none">
            <input
              type="checkbox"
              disabled={isPending}
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="size-4 rounded border-neutral-300 accent-[#1773B0]"
            />
            <span>Mark as default delivery address</span>
          </label>

          {(validationError || apiErrorMessage) && (
            <p
              role="alert"
              className="flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{validationError || apiErrorMessage}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-md bg-[#1773B0] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#136094] disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Address</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
