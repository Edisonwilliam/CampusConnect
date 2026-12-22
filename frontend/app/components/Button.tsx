"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { MinusIcon, PencilIcon, PlusIcon } from "./Icons";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "accent"
  | "destructive"
  | "destructiveOutline";

export type ButtonSize = "sm" | "md" | "lg" | "iconSm" | "iconMd";

const BASE_CLASSES =
  "relative inline-flex select-none items-center justify-center font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-chalkboard)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-paper)] disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none disabled:hover:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-2 border-[var(--ink-navy)] bg-[var(--ink-chalkboard)] text-[var(--bg-surface)] shadow-[2px_2px_0_0_var(--ink-navy)] hover:-translate-y-0.5 hover:bg-[var(--ink-chalkboard-hover)] active:translate-y-[1px] active:shadow-none",
  secondary:
    "border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[2px_2px_0_0_var(--border-rule)] hover:-translate-y-0.5 hover:border-[var(--ink-navy)] hover:bg-[var(--bg-linen)]/60 active:translate-y-[1px] active:shadow-none",
  outline:
    "border-2 border-[var(--ink-navy)] bg-transparent text-[var(--ink-navy)] hover:bg-[var(--bg-linen)]/75 active:translate-y-[1px]",
  ghost:
    "border-2 border-transparent bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-linen)]/70 hover:text-[var(--ink-primary)] active:translate-y-[1px]",
  accent:
    "border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)] hover:-translate-y-0.5 hover:brightness-95 active:translate-y-[1px] active:shadow-none",
  destructive:
    "border-2 border-[var(--ink-navy)] bg-[var(--accent-margin)] text-[var(--bg-surface)] shadow-[2px_2px_0_0_var(--ink-navy)] hover:-translate-y-0.5 hover:brightness-95 active:translate-y-[1px] active:shadow-none",
  destructiveOutline:
    "border-2 border-[var(--accent-margin)] bg-[var(--bg-surface)] text-[var(--accent-margin)] shadow-[2px_2px_0_0_var(--accent-margin)] hover:-translate-y-0.5 hover:bg-[var(--accent-margin)] hover:text-[var(--bg-surface)] active:translate-y-[1px] active:shadow-none",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 rounded-lg px-3.5 text-xs gap-1.5",
  md: "h-10 rounded-lg px-4 text-sm gap-2",
  lg: "h-12 rounded-xl px-6 text-sm gap-2",
  iconSm: "h-9 w-9 rounded-lg p-0",
  iconMd: "h-10 w-10 rounded-lg p-0",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
    fullWidth ? "w-full" : ""
  } ${className}`.trim();
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel,
  fullWidth = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      <span
        className={`inline-flex items-center justify-center gap-2 ${
          loading ? "invisible" : ""
        }`}
      >
        {children}
      </span>
      {loading && (
        <span
          aria-hidden={!loadingLabel}
          className="absolute inset-0 flex items-center justify-center gap-2 px-3"
        >
          <PencilIcon
            size={size === "sm" || size === "iconSm" ? 15 : 16}
            className="animate-bounce motion-reduce:animate-none"
          />
          {loadingLabel && <span className="truncate">{loadingLabel}</span>}
        </span>
      )}
    </button>
  );
}

export type ButtonLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {children}
    </Link>
  );
}

export function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  min = 1,
  max = 20,
  itemLabel = "item",
  size = "md",
}: {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
  max?: number;
  itemLabel?: string;
  size?: "sm" | "md";
}) {
  const heightCls = size === "sm" ? "h-9" : "h-10";
  const btnWidthCls = size === "sm" ? "w-9" : "w-10";

  return (
    <div
      className={`inline-flex ${heightCls} items-center overflow-hidden rounded-lg border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] shadow-[2px_2px_0_0_var(--ink-navy)]`}
      role="group"
      aria-label={`Quantity controls for ${itemLabel}`}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={value <= min}
        aria-label={`Decrease quantity for ${itemLabel}`}
        className={`inline-flex h-full ${btnWidthCls} items-center justify-center border-r border-[var(--border-rule)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-linen)] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:translate-y-0`}
      >
        <MinusIcon size={15} />
      </button>

      <span className="min-w-10 px-2 text-center font-mono text-sm font-bold tabular-nums text-[var(--ink-primary)]">
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={value >= max}
        aria-label={`Increase quantity for ${itemLabel}`}
        className={`inline-flex h-full ${btnWidthCls} items-center justify-center border-l border-[var(--border-rule)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-linen)] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:translate-y-0`}
      >
        <PlusIcon size={15} />
      </button>
    </div>
  );
}
