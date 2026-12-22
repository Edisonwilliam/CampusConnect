"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import ListingImage from "./ListingImage";
import {
  AlertIcon,
  BackpackIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
  WarningIcon,
} from "./Icons";
import { TapeStrip } from "./SchoolDoodles";

export type ToastVariant = "success" | "error" | "info" | "warning" | "bag";

export type ToastAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  emphasis?: "primary" | "secondary";
};

export type ToastOptions = {
  variant?: ToastVariant;
  title: string;
  message?: string;
  productImage?: string | null;
  productAlt?: string;
  actions?: ToastAction[];
  durationMs?: number;
  groupKey?: string;
};

type ToastItem = ToastOptions & {
  id: string;
  variant: ToastVariant;
  count: number;
  durationMs: number;
  remainingMs: number;
  paused: boolean;
  pulseKey: number;
};

type ToastContextValue = {
  showToast: (options: ToastOptions) => string;
  dismissToast: (id: string) => void;
  success: (title: string, message?: string, groupKey?: string) => string;
  error: (title: string, message?: string, groupKey?: string) => string;
  info: (title: string, message?: string, groupKey?: string) => string;
  warning: (title: string, message?: string, groupKey?: string) => string;
  bagAdded: (product: {
    id: number;
    title: string;
    image?: string | null;
    quantity?: number;
  }) => string;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    badgeBg: string;
    badgeText: string;
    accentBar: string;
    border: string;
    icon: ReactNode;
  }
> = {
  bag: {
    badgeBg: "bg-[var(--accent-pencil)]",
    badgeText: "text-[var(--ink-navy)]",
    accentBar: "bg-[var(--ink-chalkboard)]",
    border: "border-[var(--ink-navy)]",
    icon: <BackpackIcon size={17} />,
  },
  success: {
    badgeBg: "bg-[var(--ink-chalkboard)]",
    badgeText: "text-[var(--bg-surface)]",
    accentBar: "bg-[var(--ink-chalkboard)]",
    border: "border-[var(--ink-chalkboard)]",
    icon: <CheckCircleIcon size={17} />,
  },
  error: {
    badgeBg: "bg-[var(--accent-margin)]",
    badgeText: "text-[var(--bg-surface)]",
    accentBar: "bg-[var(--accent-margin)]",
    border: "border-[var(--accent-margin)]",
    icon: <AlertIcon size={17} />,
  },
  warning: {
    badgeBg: "bg-[var(--accent-bus)]",
    badgeText: "text-[var(--bg-surface)]",
    accentBar: "bg-[var(--accent-bus)]",
    border: "border-[var(--accent-bus)]",
    icon: <WarningIcon size={17} />,
  },
  info: {
    badgeBg: "bg-[var(--ink-navy)]",
    badgeText: "text-[var(--bg-surface)]",
    accentBar: "bg-[var(--ink-navy)]",
    border: "border-[var(--ink-navy)]",
    icon: <InfoIcon size={17} />,
  },
};

function ToastCard({
  toast,
  onDismiss,
  onPauseChange,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  onPauseChange: (id: string, paused: boolean) => void;
}) {
  const style = VARIANT_STYLES[toast.variant];
  const isAlert = toast.variant === "error" || toast.variant === "warning";
  const progressRatio =
    toast.durationMs > 0
      ? Math.max(0, Math.min(1, toast.remainingMs / toast.durationMs))
      : 0;

  return (
    <motion.div
      layout
      role={isAlert ? "alert" : "status"}
      aria-live={isAlert ? "assertive" : "polite"}
      initial={{ opacity: 0, x: 26, rotate: 2, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => onPauseChange(toast.id, true)}
      onMouseLeave={() => onPauseChange(toast.id, false)}
      onFocus={() => onPauseChange(toast.id, true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onPauseChange(toast.id, false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          onDismiss(toast.id);
        }
      }}
      className={`pointer-events-auto relative overflow-hidden rounded-xl border-2 ${style.border} bg-[var(--bg-surface)] p-3.5 shadow-[4px_4px_0_0_var(--ink-navy)]`}
    >
      <TapeStrip className="-top-2.5 right-10 rotate-2 w-12 h-4 opacity-90" />

      <div className="flex items-start gap-3">
        {toast.productImage !== undefined ? (
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-linen)]">
            <ListingImage
              src={toast.productImage}
              alt={toast.productAlt || toast.title}
              sizes="48px"
            />
          </div>
        ) : (
          <span
            className={`mt-0.5 inline-flex h-9 w-9 shrink-0 -rotate-3 items-center justify-center rounded-lg border-2 border-[var(--ink-navy)] ${style.badgeBg} ${style.badgeText} shadow-[2px_2px_0_0_var(--ink-navy)]`}
          >
            {style.icon}
          </span>
        )}

        <div className="min-w-0 flex-1 pr-6">
          <div className="flex items-center gap-1.5">
            {toast.variant === "bag" && (
              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)]">
                <BackpackIcon size={11} />
              </span>
            )}
            <p className="font-display truncate text-sm font-bold text-[var(--ink-primary)]">
              {toast.title}
              {toast.count > 1 ? ` ×${toast.count}` : ""}
            </p>
          </div>

          {toast.message && (
            <p className="mt-0.5 text-xs leading-5 text-[var(--ink-secondary)]">
              {toast.message}
            </p>
          )}

          {toast.actions && toast.actions.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {toast.actions.map((action, idx) =>
                action.href ? (
                  <Link
                    key={`${action.label}-${idx}`}
                    href={action.href}
                    onClick={() => {
                      action.onClick?.();
                      onDismiss(toast.id);
                    }}
                    className={
                      action.emphasis === "primary"
                        ? "inline-flex items-center rounded-md border-2 border-[var(--ink-navy)] bg-[var(--ink-chalkboard)] px-2.5 py-1 text-xs font-semibold text-[var(--bg-surface)] shadow-[1.5px_1.5px_0_0_var(--ink-navy)] transition-colors hover:bg-[var(--ink-chalkboard-hover)]"
                        : "inline-flex items-center rounded-md border border-[var(--border-rule)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-navy)]"
                    }
                  >
                    {action.label}
                  </Link>
                ) : (
                  <button
                    key={`${action.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      action.onClick?.();
                      onDismiss(toast.id);
                    }}
                    className={
                      action.emphasis === "primary"
                        ? "inline-flex items-center rounded-md border-2 border-[var(--ink-navy)] bg-[var(--ink-chalkboard)] px-2.5 py-1 text-xs font-semibold text-[var(--bg-surface)] shadow-[1.5px_1.5px_0_0_var(--ink-navy)] transition-colors hover:bg-[var(--ink-chalkboard-hover)]"
                        : "inline-flex items-center rounded-md border border-[var(--border-rule)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-navy)]"
                    }
                  >
                    {action.label}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-linen)] hover:text-[var(--ink-primary)]"
        >
          <CloseIcon size={15} />
        </button>
      </div>

      {/* Auto-dismiss progress rule using GPU transform */}
      <div
        aria-hidden="true"
        className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-linen)]"
      >
        <div
          className={`h-full w-full origin-left ${style.accentBar}`}
          style={{
            transform: `scaleX(${progressRatio})`,
            transition: toast.paused ? "none" : "transform 60ms linear",
          }}
        />
      </div>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seqRef = useRef(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setToastPaused = useCallback((id: string, paused: boolean) => {
    setToasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, paused } : item))
    );
  }, []);

  const showToast = useCallback((options: ToastOptions) => {
    const durationMs = options.durationMs ?? 4200;
    const variant = options.variant ?? "info";
    seqRef.current += 1;
    const generatedId = `toast-${seqRef.current}`;

    let resolvedId = generatedId;

    setToasts((prev) => {
      if (options.groupKey) {
        const existingIndex = prev.findIndex(
          (t) => t.groupKey === options.groupKey
        );
        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          resolvedId = existing.id;
          const next = [...prev];
          next[existingIndex] = {
            ...existing,
            ...options,
            variant,
            durationMs,
            remainingMs: durationMs,
            paused: false,
            count: existing.count + 1,
            pulseKey: existing.pulseKey + 1,
          };
          return next;
        }
      }

      const fresh: ToastItem = {
        ...options,
        id: generatedId,
        variant,
        durationMs,
        remainingMs: durationMs,
        paused: false,
        count: 1,
        pulseKey: 1,
      };
      return [fresh, ...prev].slice(0, 4);
    });

    return resolvedId;
  }, []);

  // Tick remaining time cleanly and pause on hover/focus
  useEffect(() => {
    if (toasts.length === 0) return;

    const interval = setInterval(() => {
      setToasts((prev) => {
        let changed = false;
        const next: ToastItem[] = [];

        for (const item of prev) {
          if (item.paused) {
            next.push(item);
            continue;
          }
          const updatedRemaining = item.remainingMs - 60;
          changed = true;
          if (updatedRemaining > 0) {
            next.push({ ...item, remainingMs: updatedRemaining });
          }
        }

        return changed ? next : prev;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [toasts.length]);

  const contextValue = useMemo<ToastContextValue>(
    () => ({
      showToast,
      dismissToast,
      success: (title, message, groupKey) =>
        showToast({ variant: "success", title, message, groupKey }),
      error: (title, message, groupKey) =>
        showToast({
          variant: "error",
          title,
          message,
          groupKey,
          durationMs: 5200,
        }),
      info: (title, message, groupKey) =>
        showToast({ variant: "info", title, message, groupKey }),
      warning: (title, message, groupKey) =>
        showToast({
          variant: "warning",
          title,
          message,
          groupKey,
          durationMs: 4800,
        }),
      bagAdded: (product) =>
        showToast({
          variant: "bag",
          title: product.title,
          message: "Packed in your bag!",
          productImage: product.image ?? null,
          productAlt: product.title,
          groupKey: `bag-add-${product.id}`,
          durationMs: 4200,
          actions: [
            { label: "View bag", href: "/cart", emphasis: "primary" },
            { label: "Keep shopping", emphasis: "secondary" },
          ],
        }),
    }),
    [dismissToast, showToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-3 bottom-4 z-50 flex flex-col gap-3 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-20 sm:w-[380px]"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastCard
              key={toast.id}
              toast={toast}
              onDismiss={dismissToast}
              onPauseChange={setToastPaused}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return ctx;
}
