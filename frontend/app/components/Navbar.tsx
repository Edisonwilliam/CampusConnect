"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useCart } from "./CartContent";
import { useAuth, User } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { Button, ButtonLink } from "./Button";
import { formatMonthYear } from "../lib/format";
import {
  BackpackIcon,
  CartIcon,
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  HomePinIcon,
  LogOutIcon,
  MenuIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from "./Icons";
import { TapeStrip } from "./SchoolDoodles";

const navLinks = [
  { href: "/Marketplace", label: "Marketplace" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/services", label: "Services" },
  { href: "/groups", label: "Study Groups" },
];

function formatBadgeCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}

function CartBagButton({
  cartCount,
  lastAddedTick,
  compact = false,
}: {
  cartCount: number;
  lastAddedTick: number;
  compact?: boolean;
}) {
  const badgeLabel = formatBadgeCount(cartCount);

  return (
    <Link
      href="/cart"
      aria-label={`Shopping bag (${cartCount} ${cartCount === 1 ? "item" : "items"})`}
      className={`group relative inline-flex h-10 items-center justify-center rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-navy)] hover:text-[var(--ink-chalkboard)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-chalkboard)] focus-visible:ring-offset-2 ${
        compact ? "w-10" : "gap-2 px-3"
      }`}
    >
      <span className="relative inline-flex items-center justify-center">
        <CartIcon size={19} />
        <AnimatePresence>
          {cartCount > 0 && (
            <motion.span
              key={`badge-${lastAddedTick}-${badgeLabel}`}
              initial={
                lastAddedTick > 0
                  ? { scale: 1.45, rotate: -10, opacity: 1 }
                  : { scale: 1, rotate: 0, opacity: 1 }
              }
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", stiffness: 460, damping: 18 }}
              aria-hidden="true"
              className="pointer-events-none absolute -right-2.5 -top-2.5 inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[var(--bg-surface)] bg-[var(--accent-bus)] px-1 font-mono text-[10px] font-bold leading-none tabular-nums text-[var(--bg-surface)] shadow-xs"
            >
              {badgeLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {!compact && (
        <span className="hidden font-mono text-xs font-semibold uppercase tracking-wide lg:inline">
          Bag
        </span>
      )}
    </Link>
  );
}

function ProfileAvatar({
  user,
  size = "sm",
}: {
  user: User;
  size?: "sm" | "lg";
}) {
  const initials = `${user.firstName?.charAt(0) ?? "S"}${
    user.lastName?.charAt(0) ?? ""
  }`.toUpperCase();
  const dimensions = size === "lg" ? "h-12 w-12 text-base" : "h-8 w-8 text-xs";

  return (
    <span
      className={`relative inline-flex shrink-0 -rotate-3 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] font-display font-bold text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)] transition-transform duration-150 group-hover:rotate-0 motion-reduce:transition-none ${dimensions}`}
    >
      {user.avatarUrl ? (
        <Image
          src={user.avatarUrl}
          alt={`${user.firstName} ${user.lastName}`}
          fill
          sizes={size === "lg" ? "48px" : "32px"}
          className="object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}

const profileMenuLinks = [
  { href: "/orders", label: "My Orders", icon: ReceiptIcon },
  { href: "/profile?tab=wishlist", label: "Wishlist", icon: HeartIcon },
  { href: "/profile?tab=addresses", label: "Addresses", icon: HomePinIcon },
  { href: "/profile?tab=details", label: "Settings", icon: SlidersIcon },
  { href: "/profile?tab=security", label: "Security", icon: ShieldCheckIcon },
];

function SchoolIdCardBody({
  user,
  onNavigate,
  onLogout,
}: {
  user: User;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] shadow-[5px_5px_0_0_var(--ink-navy)]">
      <TapeStrip className="-top-2.5 right-6 h-4 w-14 rotate-3 opacity-90" />

      {/* Student ID pocket header */}
      <div className="bg-chalkboard border-b-2 border-[var(--ink-navy)] px-4 py-3.5 text-[var(--bg-surface)]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--accent-pencil)]">
            Student ID Card
          </span>
          <span className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--bg-surface)]">
            {user.emailVerified ? "Verified" : "Pending"}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <ProfileAvatar user={user} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-base font-bold text-[var(--bg-surface)]">
              {user.firstName} {user.lastName}
            </p>
            <p className="truncate font-mono text-[11px] text-white/80">
              {user.email}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[var(--accent-pencil)]">
              Student since {formatMonthYear(user.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Report-card style quick links */}
      <div className="p-2" role="menu">
        <div className="space-y-0.5">
          {profileMenuLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-linen)]/80 hover:text-[var(--ink-chalkboard)] focus-visible:bg-[var(--bg-linen)] focus-visible:outline-none"
              >
                <Icon
                  size={17}
                  className="shrink-0 text-[var(--ink-secondary)]"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="my-2 border-t border-dashed border-[var(--border-rule)]" />

        <button
          type="button"
          role="menuitem"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--accent-margin)] transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
        >
          <LogOutIcon size={17} className="shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}

const Navbar = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showProfileDesktop, setShowProfileDesktop] = useState(false);
  const [showProfileMobile, setShowProfileMobile] = useState(false);

  const profileMenuId = useId();
  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const desktopTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  const { cart, lastAddedTick } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const closeDesktopProfile = useCallback((returnFocus = false) => {
    setShowProfileDesktop(false);
    if (returnFocus) {
      desktopTriggerRef.current?.focus();
    }
  }, []);

  const closeMobileProfile = useCallback((returnFocus = false) => {
    setShowProfileMobile(false);
    if (returnFocus) {
      mobileTriggerRef.current?.focus();
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setShowProfileDesktop(false);
    setShowProfileMobile(false);
    setIsMenuOpen(false);
    toast.info("Signed out", "Your campus locker is locked safely.", "logout");
  }, [logout, toast]);

  // Outside click & Escape for desktop profile dropdown
  useEffect(() => {
    if (!showProfileDesktop) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(e.target as Node)
      ) {
        closeDesktopProfile(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDesktopProfile(true);
      } else if (
        (e.key === "ArrowDown" || e.key === "ArrowUp") &&
        desktopDropdownRef.current
      ) {
        const items = Array.from(
          desktopDropdownRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]')
        );
        if (items.length === 0) return;
        e.preventDefault();
        const activeIdx = items.indexOf(document.activeElement as HTMLElement);
        const nextIdx =
          e.key === "ArrowDown"
            ? (activeIdx + 1) % items.length
            : (activeIdx - 1 + items.length) % items.length;
        items[nextIdx].focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDesktopProfile, showProfileDesktop]);

  // Focus trap & Escape for mobile School ID bottom sheet
  useEffect(() => {
    if (!showProfileMobile) return;

    const timer = setTimeout(() => {
      const sheet = mobileSheetRef.current;
      if (!sheet) return;
      const focusable = sheet.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      focusable[0]?.focus();
    }, 15);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobileProfile(true);
        return;
      }
      if (e.key === "Tab" && mobileSheetRef.current) {
        const focusable = Array.from(
          mobileSheetRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMobileProfile, showProfileMobile]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-[var(--border-rule)] bg-[var(--bg-paper)]/95 backdrop-blur-sm">
        <nav
          aria-label="Main navigation"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              href="/"
              className="group flex items-center gap-2.5 text-[var(--ink-primary)]"
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="inline-flex h-9 w-9 -rotate-3 items-center justify-center rounded-lg border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)] transition-transform duration-150 group-hover:rotate-0 motion-reduce:transition-none">
                <BackpackIcon size={18} />
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl font-bold tracking-tight">
                  CampusConnect
                </span>
                <span className="hidden rounded border border-[var(--border-rule)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--ink-secondary)] sm:inline">
                  Term ’26
                </span>
              </div>
            </Link>

            <div className="hidden items-center gap-2 md:flex">
              {navLinks.map((link) => {
                const active = pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`pencil-link rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[var(--bg-linen)] text-[var(--ink-chalkboard)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="hidden items-center gap-2.5 md:flex">
              <CartBagButton
                cartCount={cartCount}
                lastAddedTick={lastAddedTick}
              />

              {!isAuthenticated || !user ? (
                <div className="flex items-center gap-2">
                  <ButtonLink href="/login" variant="ghost" size="md">
                    Sign in
                  </ButtonLink>
                  <ButtonLink href="/register" variant="primary" size="md">
                    Join
                  </ButtonLink>
                </div>
              ) : (
                <div className="relative" ref={desktopDropdownRef}>
                  <button
                    ref={desktopTriggerRef}
                    type="button"
                    onClick={() => setShowProfileDesktop((prev) => !prev)}
                    className="group flex h-10 items-center gap-2 rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] pl-1.5 pr-3 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-chalkboard)] focus-visible:ring-offset-2"
                    aria-label="Open student ID menu"
                    aria-expanded={showProfileDesktop}
                    aria-controls={profileMenuId}
                    aria-haspopup="menu"
                  >
                    <ProfileAvatar user={user} size="sm" />
                    <span className="max-w-24 truncate">{user.firstName}</span>
                    <ChevronDownIcon
                      size={15}
                      className={`text-[var(--ink-secondary)] transition-transform duration-150 motion-reduce:transition-none ${
                        showProfileDesktop ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {showProfileDesktop && (
                      <motion.div
                        id={profileMenuId}
                        initial={{ opacity: 0, scale: 0.94, y: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                        transition={{
                          duration: 0.18,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ transformOrigin: "top right" }}
                        className="absolute right-0 top-12 z-50 w-72"
                      >
                        <SchoolIdCardBody
                          user={user}
                          onNavigate={() => closeDesktopProfile(false)}
                          onLogout={handleLogout}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <CartBagButton
                cartCount={cartCount}
                lastAddedTick={lastAddedTick}
                compact
              />

              {isAuthenticated && user && (
                <button
                  ref={mobileTriggerRef}
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setShowProfileMobile(true);
                  }}
                  aria-label="Open student ID sheet"
                  aria-expanded={showProfileMobile}
                  className="group inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-chalkboard)]"
                >
                  <ProfileAvatar user={user} size="sm" />
                </button>
              )}

              <Button
                variant="secondary"
                size="iconMd"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
              </Button>
            </div>
          </div>

          {isMenuOpen && (
            <div className="border-t border-[var(--border-rule)] py-4 md:hidden">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                      pathname?.startsWith(link.href)
                        ? "bg-[var(--bg-linen)] text-[var(--ink-chalkboard)]"
                        : "text-[var(--ink-primary)] hover:bg-[var(--bg-linen)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}

                <Link
                  href="/cart"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-linen)]"
                >
                  <span>School Bag Cart</span>
                  {cartCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-bus)] px-1.5 font-mono text-[11px] font-bold leading-none tabular-nums text-[var(--bg-surface)]">
                      {formatBadgeCount(cartCount)}
                    </span>
                  )}
                </Link>
              </div>

              <div className="mt-4 border-t border-[var(--border-rule)] pt-4">
                {!isAuthenticated || !user ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <ButtonLink
                      href="/login"
                      variant="secondary"
                      size="md"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign in
                    </ButtonLink>
                    <ButtonLink
                      href="/register"
                      variant="primary"
                      size="md"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Join
                    </ButtonLink>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] p-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ProfileAvatar user={user} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setShowProfileMobile(true);
                      }}
                    >
                      Open ID
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Mobile full-width School ID bottom sheet */}
      <AnimatePresence>
        {showProfileMobile && isAuthenticated && user && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end bg-[var(--ink-navy)]/55 backdrop-blur-[2px] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                closeMobileProfile(true);
              }
            }}
          >
            <motion.div
              ref={mobileSheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Student ID menu"
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 36 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full rounded-t-2xl border-t-2 border-[var(--ink-navy)] bg-[var(--bg-paper)] p-4 pb-6 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ink-secondary)]">
                  Student Locker Pocket
                </span>
                <Button
                  variant="secondary"
                  size="iconSm"
                  onClick={() => closeMobileProfile(true)}
                  aria-label="Close student ID sheet"
                >
                  <CloseIcon size={16} />
                </Button>
              </div>
              <SchoolIdCardBody
                user={user}
                onNavigate={() => closeMobileProfile(false)}
                onLogout={handleLogout}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
