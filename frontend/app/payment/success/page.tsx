"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "../../components/CartContent";
import { useAuth } from "../../components/AuthProvider";
import { Button, ButtonLink } from "../../components/Button";
import { fetchApi } from "../../lib/api";
import { formatNaira } from "../../lib/format";

type CheckoutVerification = {
  orderId: number;
  status: "pending" | "paid" | "failed" | "cancelled" | "refunded";
  paymentStatus: string | null;
  customer_email: string | null;
  amount_total: number | null;
};

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { clearCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<CheckoutVerification | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sessionId = searchParams.get("session_id");

  const verifyPayment = useCallback(async () => {
    if (!sessionId) {
      router.replace("/cart");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<CheckoutVerification>(
        `/payments/checkout-session?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: "no-store" }
      );
      setResult(data);
      if (data.status === "paid") {
        clearCart({ silent: true });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not verify payment status."
      );
    } finally {
      setLoading(false);
    }
  }, [sessionId, router, clearCart]);

  useEffect(() => {
    if (authLoading) return;
    if (!sessionId) {
      router.replace("/cart");
      return;
    }
    if (!isAuthenticated) return;

    let active = true;
    fetchApi<CheckoutVerification>(
      `/payments/checkout-session?sessionId=${encodeURIComponent(sessionId)}`,
      { cache: "no-store" }
    )
      .then((data) => {
        if (!active) return;
        setResult(data);
        if (data.status === "paid") {
          clearCart({ silent: true });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not verify payment status."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, sessionId, router, clearCart]);

  if (authLoading || (isAuthenticated && sessionId && loading)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec] px-4">
        <p className="text-sm text-[#57544d]">Verifying payment...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec] px-4">
        <div className="w-full max-w-md rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#181815]">
            Log in to confirm your order
          </h1>
          <p className="mt-2 text-sm text-[#57544d]">
            Please log in to view your payment confirmation.
          </p>
          <ButtonLink href="/login" variant="primary" size="md" className="mt-6">
            Log In
          </ButtonLink>
        </div>
      </main>
    );
  }

  const status = result?.status;

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-8 text-center">
          {error ? (
            <>
              <h1 className="font-display text-2xl font-semibold text-[#181815]">
                Verification issue
              </h1>
              <p className="mt-2 text-sm text-[#57544d]">{error}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="primary" size="md" onClick={verifyPayment}>
                  Retry Verification
                </Button>
                <ButtonLink href="/orders" variant="secondary" size="md">
                  View Orders
                </ButtonLink>
              </div>
            </>
          ) : status === "paid" ? (
            <>
              <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
                Payment Successful
              </h1>

              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Order #{result?.orderId} has been confirmed.
                {result?.amount_total
                  ? ` Total paid: ${formatNaira(result.amount_total / 100)}.`
                  : ""}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <ButtonLink href="/Marketplace" variant="primary" size="md">
                  Continue Shopping
                </ButtonLink>

                <ButtonLink href="/orders" variant="secondary" size="md">
                  View Orders
                </ButtonLink>
              </div>
            </>
          ) : status === "pending" ? (
            <>
              <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
                Payment Processing
              </h1>

              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                We are waiting for final confirmation from the payment provider.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button variant="primary" size="md" onClick={verifyPayment}>
                  Refresh Status
                </Button>
                <ButtonLink href="/orders" variant="secondary" size="md">
                  View Orders
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
                Payment Not Completed
              </h1>

              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Your payment status is currently &ldquo;{status || "failed"}&rdquo;.
                Your bag has not been cleared.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <ButtonLink href="/cart" variant="primary" size="md">
                  Back to Bag
                </ButtonLink>
                <ButtonLink href="/orders" variant="secondary" size="md">
                  View Orders
                </ButtonLink>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f3ec]">
          <p className="text-sm text-[#57544d]">Loading payment...</p>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
