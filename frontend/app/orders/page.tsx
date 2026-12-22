"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { ButtonLink } from "../components/Button";
import { EmptyState, ErrorState } from "../components/StateViews";
import { fetchApi } from "../lib/api";
import { formatNaira, formatOrderDate } from "../lib/format";

type OrderItem = {
  id: number;
  listingId: number;
  title: string;
  unitPrice: number;
  quantity: number;
};

type Order = {
  id: number;
  status: "pending" | "paid" | "failed" | "cancelled" | "refunded";
  totalAmount: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  items: OrderItem[];
};

const statusBadgeStyles: Record<Order["status"], string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
  refunded: "bg-blue-100 text-blue-800",
};

export default function OrdersPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<Order[]>("/payments/orders", {
        cache: "no-store",
      });
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let active = true;
    fetchApi<Order[]>("/payments/orders", { cache: "no-store" })
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load orders."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#f6f3ec] px-4 py-10">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="h-8 w-40 animate-pulse rounded bg-[#ede8dc]" />
          <div className="h-36 animate-pulse rounded-xl bg-[#ede8dc]" />
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec] px-4">
        <div className="text-center">
          <h1 className="font-display text-2xl font-semibold text-[#181815]">
            Log in to view your orders
          </h1>
          <ButtonLink href="/login" variant="primary" size="md" className="mt-5">
            Log in
          </ButtonLink>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f3ec] px-4 py-10">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="h-8 w-40 animate-pulse rounded bg-[#ede8dc]" />
          <div className="h-36 animate-pulse rounded-xl bg-[#ede8dc]" />
          <div className="h-36 animate-pulse rounded-xl bg-[#ede8dc]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-end justify-between border-b border-[#ddd6c7] pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
              Receipts
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#181815]">
              Your Orders
            </h1>
            <p className="mt-1 text-sm text-[#57544d]">
              Verified marketplace checkout history and statuses.
            </p>
          </div>
          <ButtonLink href="/Marketplace" variant="secondary" size="sm">
            Browse Marketplace
          </ButtonLink>
        </div>

        {error ? (
          <ErrorState
            title="Could not load orders"
            message={error}
            onRetry={loadOrders}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="Items you purchase in the marketplace will appear here."
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ede8dc] pb-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#181815]">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-[#7a756b]">
                      Placed {formatOrderDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wide ${
                        statusBadgeStyles[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-mono text-lg font-semibold text-[#1b4332]">
                      {formatNaira(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2 text-sm text-[#57544d]">
                  {order.items?.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between"
                    >
                      <span>
                        {item.title} × {item.quantity}
                      </span>
                      <span className="font-mono font-medium text-[#181815]">
                        {formatNaira(Number(item.unitPrice) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
