"use client";

import { AlertIcon, BookIcon } from "./Icons";
import { Button } from "./Button";

export function ListingGridSkeleton({
  count = 6,
  columns = "grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
}: {
  count?: number;
  columns?: string;
}) {
  return (
    <div
      className={`grid ${columns}`}
      aria-busy="true"
      aria-label="Loading listings"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="relative overflow-hidden rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)]"
        >
          <div className="h-52 w-full animate-pulse bg-[var(--bg-linen)] motion-reduce:animate-none" />
          <div className="bg-graph-grid space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-20 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
              <div className="h-4 w-12 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
            </div>
            <div className="h-6 w-3/4 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-[var(--bg-linen)] motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div
      className="grid overflow-hidden rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] md:grid-cols-2"
      aria-busy="true"
      aria-label="Loading details"
    >
      <div className="h-[350px] animate-pulse bg-[var(--bg-linen)] motion-reduce:animate-none md:h-[520px]" />
      <div className="bg-graph-grid space-y-5 p-6 md:p-10">
        <div className="flex justify-between">
          <div className="h-6 w-24 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
          <div className="h-5 w-16 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
        </div>
        <div className="h-9 w-3/4 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
        <div className="space-y-2 border-t border-[var(--border-rule)] pt-5">
          <div className="h-4 w-20 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
          <div className="h-5 w-1/2 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
        </div>
        <div className="space-y-2 border-t border-[var(--border-rule)] pt-5">
          <div className="h-4 w-24 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-linen)] motion-reduce:animate-none" />
        </div>
        <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--bg-linen)] motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export function ErrorState({
  title = "The noticeboard slipped—couldn’t load this page",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-60 flex-col items-center justify-center rounded-xl border-2 border-[var(--accent-margin)]/40 bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[3px_3px_0_0_rgba(201,59,59,0.16)]"
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--accent-margin)] bg-red-50 text-[var(--accent-margin)]">
        <AlertIcon size={20} />
      </span>
      <h3 className="font-display mt-4 text-lg font-semibold text-[var(--ink-primary)]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
        {message}
      </p>
      {onRetry && (
        <Button variant="primary" size="md" onClick={onRetry} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-graph-grid flex min-h-60 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-rule)] px-6 py-12 text-center">
      <span className="inline-flex h-11 w-11 -rotate-3 items-center justify-center rounded-lg border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)]">
        <BookIcon size={20} />
      </span>
      <h3 className="font-display mt-4 text-lg font-semibold text-[var(--ink-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="secondary" size="md" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
