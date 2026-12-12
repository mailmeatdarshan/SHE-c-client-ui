"use client";

import { io, type Socket } from "socket.io-client";
import type { CreatedOrder } from "@/lib/order-api";

export type OrderSocketEventType =
  | "ORDER_CREATE"
  | "PAYMENT_STATUS_UPDATE"
  | "ORDER_STATUS_UPDATE";

export interface OrderSocketEvent {
  event_type: OrderSocketEventType;
  data: Partial<CreatedOrder> & { _id?: string; userId?: string };
}

interface ServerToClientEvents {
  "order-update": (event: OrderSocketEvent) => void;
  join: (payload: { roomId: string }) => void;
  "auth-error": (payload: { message: string }) => void;
}

interface ClientToServerEvents {
  join: (payload?: { roomId?: string; id?: string }) => void;
}

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

const SOCKET_SERVICE_URL =
  process.env.NEXT_PUBLIC_SOCKET_SERVICE_URL || "http://localhost:5004";

let clientSocket: Socket<ServerToClientEvents, ClientToServerEvents> | null =
  null;
let hasAttemptedRefresh = false;

/** Return a lazy singleton Socket.IO client configured with cookie credentials. */
export function getClientSocket(): Socket<
  ServerToClientEvents,
  ClientToServerEvents
> {
  if (!clientSocket) {
    clientSocket = io(SOCKET_SERVICE_URL, {
      withCredentials: true,
      autoConnect: false,
    });

    clientSocket.on("connect", () => {
      hasAttemptedRefresh = false;
    });

    clientSocket.on("connect_error", async (err) => {
      if (err.message !== "Unauthorized" || hasAttemptedRefresh) {
        return;
      }
      hasAttemptedRefresh = true;
      try {
        const res = await fetch(`${BACKEND_API_URL}/api/auth/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (res.ok && clientSocket && !clientSocket.connected) {
          clientSocket.connect();
        }
      } catch {
        // Wait for next explicit connect or session refresh
      }
    });
  }
  return clientSocket;
}

export function connectUserSocket(userId?: string | number | null): Socket<
  ServerToClientEvents,
  ClientToServerEvents
> {
  const s = getClientSocket();
  hasAttemptedRefresh = false;
  if (!s.connected) {
    s.connect();
  }
  if (userId !== undefined && userId !== null && String(userId).trim()) {
    s.emit("join", { id: String(userId).trim() });
  }
  return s;
}

export function disconnectClientSocket(): void {
  if (clientSocket?.connected) {
    clientSocket.disconnect();
  }
}
