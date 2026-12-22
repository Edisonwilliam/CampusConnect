"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function ScribbleUnderline({
  className = "text-[var(--accent-bus)]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      className={`pointer-events-none mt-0.5 block h-3 w-full ${className}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <motion.path
        d="M3 9.5C44 4.2 114 2.5 217 8.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export function DrawArrowDoodle({
  className = "text-[var(--ink-navy)]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 80 44"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M6 34C26 30 48 20 68 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 4"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.25 }}
      />
      <motion.path
        d="M58 8L70 9.5L63 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.8 }}
      />
    </svg>
  );
}

export function StickerBadge({
  children,
  tone = "yellow",
  rotate = -2,
}: {
  children: ReactNode;
  tone?: "yellow" | "orange" | "green" | "red";
  rotate?: number;
}) {
  const palette = {
    yellow: "bg-[var(--accent-pencil)] text-[var(--ink-navy)] border-[var(--ink-navy)]",
    orange: "bg-[var(--accent-bus)] text-[var(--bg-surface)] border-[var(--ink-primary)]",
    green: "bg-[var(--ink-chalkboard)] text-[var(--bg-surface)] border-[var(--ink-primary)]",
    red: "bg-[var(--accent-margin)] text-[var(--bg-surface)] border-[var(--ink-primary)]",
  }[tone];

  return (
    <motion.span
      style={{ rotate }}
      whileHover={{ rotate: rotate > 0 ? -2.5 : 2.5, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={`inline-flex items-center gap-1 rounded-md border-2 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[2px_2px_0_0_var(--ink-primary)] ${palette}`}
    >
      {children}
    </motion.span>
  );
}

export function TapeStrip({
  className = "-top-3 left-6 -rotate-3",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-5 w-16 border border-[#d6c9a5] bg-[#f7edd0]/85 shadow-xs ${className}`}
    />
  );
}

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
