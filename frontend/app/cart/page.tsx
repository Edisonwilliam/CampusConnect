"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "../components/CartContent";
import { useAuth } from "../components/AuthProvider";
import { useConfirm } from "../components/ConfirmModal";
import { useToast } from "../components/ToastProvider";
import { Button, ButtonLink, QuantityStepper } from "../components/Button";
import ListingImage from "../components/ListingImage";
import { TapeStrip } from "../components/SchoolDoodles";
import { fetchApi } from "../lib/api";
import { formatNaira } from "../lib/format";
import {
  ArrowRightIcon,
  BackpackIcon,
  PinIcon,
  TrashIcon,
} from "../components/Icons";

function CartPageContent() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { isAuthenticated, loading: authLoading } = useAuth();
  const { confirm } = useConfirm();
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissedNotice, setDismissedNotice] = useState(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const canceled = searchParams.get("canceled") === "true";
  const notice =
    canceled && !dismissedNotice
      ? "Checkout was cancelled. Everything in your bag is still waiting here."
      : null;

  const total = cart.reduce((sum, product) => {
    return sum + product.price * product.quantity;
  }, 0);

  const totalItems = cart.reduce((sum, product) => {
    return sum + product.quantity;
  }, 0);

  useEffect(() => {
    idempotencyKeyRef.current = null;
  }, [cart]);

  useEffect(() => {
    const orderId = searchParams.get("orderId");

    if (canceled && orderId && isAuthenticated) {
      fetchApi(`/payments/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: "POST",
      }).catch(() => {
        // Non-blocking cleanup
      });
    }
  }, [canceled, searchParams, isAuthenticated]);

  const handleRemoveItem = async (id: number, title: string) => {
    const ok = await confirm({
      title: "Take this out of your bag?",
      description: `Remove "${title}" from your school bag? You can undo right after removing it.`,
      confirmLabel: "Remove from bag",
      cancelLabel: "Keep in bag",
      tone: "destructive",
    });
    if (ok) {
      removeFromCart(id);
    }
  };

  const handleClearBag = async () => {
    const ok = await confirm({
      title: "Empty your whole school bag?",
      description: `This removes all ${totalItems} ${
        totalItems === 1 ? "item" : "items"
      } currently packed in your bag.`,
      confirmLabel: "Clear bag",
      cancelLabel: "Keep items",
      tone: "destructive",
    });
    if (ok) {
      clearCart();
    }
  };

  const handleCheckout = async () => {
    if (submittingRef.current || authLoading) return;

    if (!isAuthenticated) {
      toast.info(
        "Sign in required",
        "Log in with your student account to complete checkout.",
        "checkout-auth"
      );
      router.push("/login");
      return;
    }

    if (cart.length === 0) {
      setError("Your school bag is empty.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setError(null);
    setDismissedNotice(true);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    try {
      const data = await fetchApi<{ sessionId: string; url: string | null }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyKeyRef.current,
          },
          body: JSON.stringify({
            items: cart.map((item) => ({
              listingId: item.id,
              quantity: item.quantity,
            })),
          }),
        }
      );

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL in response");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to proceed to checkout. Please try again.";
      setError(message);
      toast.error("Checkout failed", message, "checkout-error");
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <main className="bg-notebook-ruled min-h-screen px-4 py-10 md:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border-rule)] pb-5">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
              Checkout Bag
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
              Your School Bag
            </h1>

            <p className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
              {totalItems} {totalItems === 1 ? "item" : "items"} packed
            </p>
          </div>

          {cart.length > 0 && (
            <Button
              variant="destructiveOutline"
              size="sm"
              onClick={handleClearBag}
            >
              <TrashIcon size={15} />
              <span>Clear Bag</span>
            </Button>
          )}
        </div>

        {notice && (
          <div
            role="status"
            className="mb-6 rounded-xl border-2 border-[var(--accent-pencil)] bg-amber-50 p-4 text-sm font-medium text-[var(--ink-navy)]"
          >
            {notice}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-graph-grid relative flex min-h-[380px] flex-col items-center justify-center rounded-2xl border-2 border-[var(--ink-navy)] px-6 text-center shadow-[5px_5px_0_0_var(--ink-navy)]">
            <TapeStrip className="-top-3 left-10 -rotate-3" />
            <div className="mb-4 flex h-14 w-14 -rotate-3 items-center justify-center rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)]">
              <BackpackIcon size={24} />
            </div>
            <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
              Your school bag is empty
            </h2>

            <p className="mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
              Browse the marketplace and pack backpacks, textbooks, or campus
              supplies for Monday morning.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/Marketplace" variant="primary" size="md">
                <span>Browse Marketplace</span>
                <ArrowRightIcon size={16} />
              </ButtonLink>
              {isAuthenticated && (
                <ButtonLink href="/orders" variant="secondary" size="md">
                  View Orders
                </ButtonLink>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {cart.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col gap-4 rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_0_var(--ink-navy)] sm:flex-row"
                >
                  <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-lg border border-[var(--border-rule)] sm:h-32 sm:w-32">
                    <ListingImage
                      src={product.image}
                      alt={product.title}
                      sizes="160px"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/Marketplace/${product.id}`}
                            className="font-display text-lg font-bold text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                          >
                            {product.title}
                          </Link>

                          <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                            {product.category} · {product.condition}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
                            <PinIcon
                              size={13}
                              className="text-[var(--ink-muted)]"
                            />
                            {product.location}
                          </p>
                        </div>

                        <p className="whitespace-nowrap font-mono text-base font-bold text-[var(--ink-primary)]">
                          {formatNaira(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-rule)] pt-3">
                      <QuantityStepper
                        value={product.quantity}
                        min={1}
                        max={20}
                        size="sm"
                        itemLabel={product.title}
                        onDecrease={() => decreaseQuantity(product.id)}
                        onIncrease={() => increaseQuantity(product.id)}
                      />

                      <div className="text-right">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Subtotal
                        </p>

                        <p className="font-mono font-bold text-[var(--ink-chalkboard)]">
                          {formatNaira(product.price * product.quantity)}
                        </p>
                      </div>

                      <Button
                        variant="destructiveOutline"
                        size="sm"
                        onClick={() =>
                          handleRemoveItem(product.id, product.title)
                        }
                      >
                        <TrashIcon size={15} />
                        <span>Remove</span>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="bg-graph-grid relative h-fit rounded-2xl border-2 border-[var(--ink-navy)] p-6 shadow-[4px_4px_0_0_var(--ink-navy)]">
              <TapeStrip className="-top-3 right-8 rotate-2" />
              <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                Bag Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--ink-secondary)]">Items</span>

                  <span className="font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[var(--ink-secondary)]">Subtotal</span>

                  <span className="font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                    {formatNaira(total)}
                  </span>
                </div>

                <div className="border-t-2 border-[var(--border-rule)] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-[var(--ink-primary)]">
                      Total
                    </span>

                    <span className="font-mono text-2xl font-bold tabular-nums text-[var(--ink-chalkboard)]">
                      {formatNaira(total)}
                    </span>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border-2 border-[var(--accent-margin)]/40 bg-red-50 p-3 text-sm font-medium text-[var(--accent-margin)]"
                  >
                    {error}
                  </div>
                )}

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  loadingLabel="Opening checkout..."
                  disabled={cart.length === 0 || authLoading}
                  onClick={handleCheckout}
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRightIcon size={16} />
                </Button>

                <ButtonLink
                  href="/Marketplace"
                  variant="secondary"
                  size="md"
                  fullWidth
                >
                  Continue Shopping
                </ButtonLink>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg-paper)]">
          <p className="text-sm text-[var(--ink-secondary)]">
            Unpacking your school bag...
          </p>
        </main>
      }
    >
      <CartPageContent />
    </Suspense>
  );
}
