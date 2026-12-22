"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackpackIcon, BellIcon, BookIcon } from "./Icons";

const Footer = () => {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const timer = setTimeout(() => {
      setYear(new Date().getFullYear());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <footer className="border-t-2 border-[var(--border-rule)] bg-[var(--bg-linen)]/75">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-xl font-bold text-[var(--ink-primary)]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)]">
                <BackpackIcon size={16} />
              </span>
              CampusConnect
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--ink-secondary)]">
              School bags, desk gear, textbooks, gate-side hostels, student
              technicians, and study circles gathered cleanly on one campus
              noticeboard.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)]">
              <BellIcon size={14} className="text-[var(--accent-bus)]" />
              <span>Term Desk · Open 7 days across campus gates</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ink-chalkboard)]">
              <BookIcon size={14} />
              <span>Directory</span>
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/Marketplace"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Marketplace &amp; Bags
                </Link>
              </li>
              <li>
                <Link
                  href="/accommodation"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Accommodation
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Campus Services
                </Link>
              </li>
              <li>
                <Link
                  href="/groups"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Study Groups
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ink-chalkboard)]">
              Locker &amp; Orders
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/cart"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  School Bag Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Order History &amp; Receipts
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="pencil-link text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]"
                >
                  Create Student Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border-rule)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} CampusConnect. School Gear &amp; Campus Noticeboard.</p>
          <p className="font-mono">
            Server-verified pricing &amp; receipts powered by Stripe
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
