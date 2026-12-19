import { BACKEND_API_URL } from "@/lib/catalog-api";

export const ORDER_API_BASE_URL = `${BACKEND_API_URL}/api/order`;

export interface OrderCustomerAddress {
  text: string;
  isDefault: boolean;
}

export interface OrderCustomer {
  _id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  addresses: OrderCustomerAddress[];
  createdAt?: string;
  updatedAt?: string;
}

interface GetCustomerResponse {
  success: boolean;
  customer: OrderCustomer;
}

let pendingRefresh: Promise<boolean> | null = null;

async function refreshAuthSession(): Promise<boolean> {
  if (!pendingRefresh) {
    pendingRefresh = (async () => {
      try {
        const res = await fetch(`${BACKEND_API_URL}/api/auth/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        pendingRefresh = null;
      }
    })();
  }
  return pendingRefresh;
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const payload = (await res.json()) as {
      errors?: Array<{ msg?: string }>;
      message?: string;
    };
    return (
      payload.errors?.[0]?.msg ||
      payload.message ||
      `Request failed with status ${res.status}`
    );
  } catch {
    return `Request failed with status ${res.status}`;
  }
}

export async function orderFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const execute = () =>
    fetch(`${ORDER_API_BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });

  let res = await execute();

  if (res.status === 401) {
    const refreshed = await refreshAuthSession();
    if (refreshed) {
      res = await execute();
    }
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  return (await res.json()) as T;
}

/** Fetch or lazily provision the logged-in customer profile from order-service. */
export async function fetchOrderCustomer(): Promise<OrderCustomer> {
  const data = await orderFetch<GetCustomerResponse>("/customer", {
    method: "GET",
  });
  return data.customer;
}

export interface AddAddressInput {
  customerId: string;
  address: string;
  isDefault?: boolean;
}

/** Save a new delivery address on the customer document in order-service. */
export async function addCustomerAddress({
  customerId,
  address,
  isDefault = false,
}: AddAddressInput): Promise<OrderCustomer> {
  const data = await orderFetch<GetCustomerResponse>(
    `/customer/addresses/${customerId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ address, isDefault }),
    }
  );
  return data.customer;
}

export interface OrderItemInput {
  productId: string;
  name: string;
  packSize?: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface CreateOrderInput {
  customerId: string;
  cart: OrderItemInput[];
  address: string;
  comment?: string;
  paymentMode: "card" | "shop_pay" | "apple_pay" | "paypal" | "afterpay" | "cod";
  shippingMethod: "standard" | "express";
  couponCode?: string;
  discountTotal?: number;
  taxes?: number;
}

export interface CreatedOrder {
  _id: string;
  customerId: string;
  userId: string;
  cart: OrderItemInput[];
  address: string;
  paymentMode: CreateOrderInput["paymentMode"];
  shippingMethod: CreateOrderInput["shippingMethod"];
  couponCode?: string;
  subtotal: number;
  discountTotal: number;
  deliveryCharges: number;
  taxes: number;
  total: number;
  paymentStatus: string;
  paymentId?: string | null;
  paymentTransactionId?: string | null;
  orderStatus: string;
  createdAt?: string;
}

export interface PopulatedOrderCustomer {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface OrderDetails extends Omit<CreatedOrder, "customerId"> {
  customerId: string | PopulatedOrderCustomer;
}

export interface OrderPaymentSession {
  id: string;
  keyId?: string;
  amount?: number;
  currency?: string;
  paymentUrl?: string | null;
  paymentStatus: "no_payment_required" | "paid" | "unpaid";
}

export interface CreateOrderResult {
  order: CreatedOrder;
  paymentSession: OrderPaymentSession | null;
  paymentUrl: string | null;
}

interface CreateOrderResponse {
  success: boolean;
  order: CreatedOrder;
  paymentSession?: OrderPaymentSession | null;
  paymentUrl?: string | null;
}

export interface VerifyOrderPaymentInput {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

interface VerifyOrderPaymentResponse {
  success: boolean;
  order: CreatedOrder;
}

interface GetOrderResponse {
  success: boolean;
  order: OrderDetails;
}

export interface OrderStatusSnapshot {
  _id: string;
  orderStatus: string;
}

interface GetOrderStatusResponse {
  success: boolean;
  order: OrderStatusSnapshot;
}

export interface FetchMyOrdersResult {
  orders: CreatedOrder[];
  total: number;
  page: number;
  limit: number;
}

interface GetMyOrdersResponse extends FetchMyOrdersResult {
  success: boolean;
}

/** Place a new customer order through order-service with idempotency protection. */
export async function createOrder(
  payload: CreateOrderInput,
  idempotencyKey?: string
): Promise<CreateOrderResult> {
  const data = await orderFetch<CreateOrderResponse>("/orders", {
    method: "POST",
    headers: idempotencyKey ? { "idempotency-key": idempotencyKey } : undefined,
    body: JSON.stringify(payload),
  });
  return {
    order: data.order,
    paymentSession: data.paymentSession ?? null,
    paymentUrl: data.paymentUrl ?? null,
  };
}

/** Verify a Razorpay Standard Checkout payment server-side and mark the order paid. */
export async function verifyOrderPayment(
  payload: VerifyOrderPaymentInput
): Promise<CreatedOrder> {
  const data = await orderFetch<VerifyOrderPaymentResponse>("/orders/verify-payment", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.order;
}

/** Discard a pending online order when the user closes or fails Razorpay checkout. */
export async function abandonPendingOrder(orderId: string): Promise<void> {
  await orderFetch(`/orders/${encodeURIComponent(orderId)}/cancel-pending`, {
    method: "POST",
    keepalive: true,
  });
}

export interface VerifyCouponResponse {
  valid: boolean;
  code: string;
  title: string;
  type?: "percentage" | "free_shipping";
  discount: number;
  minOrderValue?: number;
  validUpto: string;
}

/** Fetch a single order by ID (authenticated customer or admin). */
export async function fetchOrderById(orderId: string): Promise<OrderDetails> {
  const data = await orderFetch<GetOrderResponse>(
    `/orders/${encodeURIComponent(orderId)}`,
    { method: "GET" }
  );
  return data.order;
}

/** Poll only the orderStatus field using backend field projection. */
export async function fetchOrderStatus(
  orderId: string
): Promise<OrderStatusSnapshot> {
  const data = await orderFetch<GetOrderStatusResponse>(
    `/orders/${encodeURIComponent(orderId)}?fields=orderStatus`,
    { method: "GET" }
  );
  return data.order;
}

/** Fetch paginated orders belonging to the currently authenticated user. */
export async function fetchMyOrders({
  page = 1,
  limit = 10,
}: { page?: number; limit?: number } = {}): Promise<FetchMyOrdersResult> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const data = await orderFetch<GetMyOrdersResponse>(
    `/orders/mine?${params.toString()}`,
    { method: "GET" }
  );
  return {
    orders: data.orders,
    total: data.total,
    page: data.page,
    limit: data.limit,
  };
}

/** Verify a promotional coupon code against order-service. */
export async function verifyCoupon(
  code: string
): Promise<VerifyCouponResponse> {
  return await orderFetch<VerifyCouponResponse>("/coupons/verify", {
    method: "POST",
    body: JSON.stringify({ code: code.trim() }),
  });
}



