"use client";

import Image from "next/image";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, User } from "../components/AuthProvider";
import { useCart } from "../components/CartContent";
import { useToast } from "../components/ToastProvider";
import { useConfirm } from "../components/ConfirmModal";
import { Button, ButtonLink } from "../components/Button";
import ListingImage from "../components/ListingImage";
import { EmptyState, ErrorState } from "../components/StateViews";
import { StickerBadge, TapeStrip } from "../components/SchoolDoodles";
import {
  BackpackIcon,
  CheckIcon,
  HeartIcon,
  HomePinIcon,
  LogOutIcon,
  PlusIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  SlidersIcon,
  TrashIcon,
  UserIcon,
} from "../components/Icons";
import { fetchApi } from "../lib/api";
import {
  formatMonthYear,
  formatNaira,
  formatOrderDate,
} from "../lib/format";
import {
  readAddresses,
  readWishlist,
  SavedAddress,
  WishlistItem,
  writeAddresses,
  writeWishlist,
} from "../lib/studentPrefs";

type ProfileTab = "details" | "orders" | "wishlist" | "addresses" | "security";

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
  paid: "border-emerald-700/30 bg-emerald-100 text-emerald-900",
  pending: "border-amber-700/30 bg-amber-100 text-amber-900",
  failed: "border-[var(--accent-margin)]/40 bg-red-100 text-[var(--accent-margin)]",
  cancelled: "border-[var(--border-rule)] bg-[var(--bg-linen)] text-[var(--ink-secondary)]",
  refunded: "border-sky-700/30 bg-sky-100 text-sky-900",
};

const tabs: { id: ProfileTab; label: string; icon: typeof SlidersIcon }[] = [
  { id: "details", label: "Details", icon: SlidersIcon },
  { id: "orders", label: "Orders", icon: ReceiptIcon },
  { id: "wishlist", label: "Wishlist", icon: HeartIcon },
  { id: "addresses", label: "Addresses", icon: HomePinIcon },
  { id: "security", label: "Security", icon: ShieldCheckIcon },
];

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab") as ProfileTab | null;
  const activeTab: ProfileTab =
    rawTab && tabs.some((t) => t.id === rawTab) ? rawTab : "details";

  const { user, isAuthenticated, loading, setSessionUser, logout } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();
  const { confirm } = useConfirm();

  const [detailsForm, setDetailsForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    school: "",
    department: "",
    level: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [savingDetails, setSavingDetails] = useState(false);
  const [savedRecent, setSavedRecent] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressDraft, setAddressDraft] = useState({
    label: "",
    recipient: "",
    campusArea: "",
    details: "",
    phone: "",
  });
  const [addressError, setAddressError] = useState<string | null>(null);

  // Sync user details + local wishlist/addresses safely after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        setDetailsForm({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          phone: user.phone || "",
          school: user.school || "",
          department: user.department || "",
          level: user.level || "",
        });
      }
      setWishlist(readWishlist());
      setAddresses(readAddresses());
    }, 0);
    return () => clearTimeout(timer);
  }, [user]);

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const data = await fetchApi<Order[]>("/payments/orders", {
        cache: "no-store",
      });
      setOrders(data);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Failed to load orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    fetchApi<Order[]>("/payments/orders", { cache: "no-store" })
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) {
          setOrdersError(
            err instanceof Error ? err.message : "Failed to load orders."
          );
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const switchTab = (tab: ProfileTab) => {
    router.replace(tab === "details" ? "/profile" : `/profile?tab=${tab}`, {
      scroll: false,
    });
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const nextErrors: Record<string, string> = {};
    if (!detailsForm.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }
    if (!detailsForm.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }
    if (detailsForm.school.trim().length > 0 && detailsForm.school.trim().length < 2) {
      nextErrors.school = "Enter at least 2 characters for your school.";
    }
    if (
      detailsForm.department.trim().length > 0 &&
      detailsForm.department.trim().length < 2
    ) {
      nextErrors.department = "Enter at least 2 characters for your department.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      toast.warning(
        "Check highlighted fields",
        "Please fix the form errors before saving.",
        "profile-validation"
      );
      return;
    }

    setFieldErrors({});
    setSavingDetails(true);
    setSavedRecent(false);

    try {
      const payload: Record<string, string> = {
        firstName: detailsForm.firstName.trim(),
        lastName: detailsForm.lastName.trim(),
      };
      if (detailsForm.phone.trim()) payload.phone = detailsForm.phone.trim();
      if (detailsForm.school.trim()) payload.school = detailsForm.school.trim();
      if (detailsForm.department.trim()) {
        payload.department = detailsForm.department.trim();
      }
      if (detailsForm.level.trim()) payload.level = detailsForm.level.trim();

      const updated = await fetchApi<User>(`/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setSessionUser(updated);
      setSavedRecent(true);
      toast.success(
        "Student ID updated",
        "Your campus details have been saved.",
        "profile-saved"
      );
      setTimeout(() => setSavedRecent(false), 2600);
    } catch (err) {
      toast.error(
        "Couldn't save profile",
        err instanceof Error ? err.message : "Please try again.",
        "profile-save-err"
      );
    } finally {
      setSavingDetails(false);
    }
  };

  const handleRemoveWishlist = async (item: WishlistItem) => {
    const ok = await confirm({
      title: "Remove from wishlist?",
      description: `Take "${item.title}" off your saved list? You can always bookmark it again in the Marketplace.`,
      confirmLabel: "Remove item",
      cancelLabel: "Keep saved",
      tone: "destructive",
    });
    if (!ok) return;

    const updated = wishlist.filter((entry) => entry.id !== item.id);
    setWishlist(updated);
    writeWishlist(updated);
    toast.info("Removed from wishlist", item.title, `wishlist-del-${item.id}`);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addressDraft.label.trim() ||
      !addressDraft.recipient.trim() ||
      !addressDraft.campusArea.trim() ||
      !addressDraft.details.trim()
    ) {
      setAddressError("Please fill in label, recipient, campus area, and hostel/room.");
      return;
    }

    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: addressDraft.label.trim(),
      recipient: addressDraft.recipient.trim(),
      campusArea: addressDraft.campusArea.trim(),
      details: addressDraft.details.trim(),
      phone: addressDraft.phone.trim() || user?.phone || "",
      isDefault: addresses.length === 0,
    };

    const next = [...addresses, newAddr];
    setAddresses(next);
    writeAddresses(next);
    setAddressDraft({
      label: "",
      recipient: "",
      campusArea: "",
      details: "",
      phone: "",
    });
    setAddressError(null);
    setShowAddressForm(false);
    toast.success("Address saved", `${newAddr.label} added to your locker.`);
  };

  const handleDeleteAddress = async (addr: SavedAddress) => {
    const ok = await confirm({
      title: "Delete saved address?",
      description: `Delete "${addr.label}" (${addr.campusArea}) from your saved drop-off addresses?`,
      confirmLabel: "Delete address",
      cancelLabel: "Keep address",
      tone: "destructive",
    });
    if (!ok) return;

    const next = addresses.filter((item) => item.id !== addr.id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) {
      next[0] = { ...next[0], isDefault: true };
    }
    setAddresses(next);
    writeAddresses(next);
    toast.info("Address deleted", addr.label, `addr-del-${addr.id}`);
  };

  const handleSetDefaultAddress = (id: string) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    writeAddresses(next);
    toast.success("Default drop-off updated");
  };

  const handleSignOutClick = async () => {
    const ok = await confirm({
      title: "Sign out of CampusConnect?",
      description:
        "You will need to sign back in to manage listings or check out from your bag.",
      confirmLabel: "Sign out",
      cancelLabel: "Stay signed in",
      tone: "destructive",
    });
    if (!ok) return;
    await logout();
    toast.info("Signed out", "See you on campus soon.");
    router.push("/");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--bg-paper)] px-4 py-12">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-44 animate-pulse rounded-2xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] motion-reduce:animate-none" />
          <div className="h-72 animate-pulse rounded-2xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] motion-reduce:animate-none" />
        </div>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <main className="bg-notebook-ruled flex min-h-screen items-center justify-center px-4 py-12">
        <div className="relative max-w-md rounded-2xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] p-8 text-center shadow-[5px_5px_0_0_var(--ink-navy)]">
          <TapeStrip className="-top-3 left-10 -rotate-2" />
          <span className="mx-auto inline-flex h-12 w-12 -rotate-3 items-center justify-center rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)]">
            <UserIcon size={22} />
          </span>
          <h1 className="font-display mt-4 text-2xl font-bold text-[var(--ink-primary)]">
            Sign in to open your Student ID
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            View your campus details, order receipts, wishlist, and delivery
            drop-offs in one place.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/login" variant="primary" size="md">
              Sign in
            </ButtonLink>
            <ButtonLink href="/register" variant="secondary" size="md">
              Join Term
            </ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  const initials = `${user.firstName?.charAt(0) ?? "S"}${
    user.lastName?.charAt(0) ?? ""
  }`.toUpperCase();

  return (
    <main className="bg-notebook-ruled min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* School ID Card Header */}
        <section className="relative rounded-2xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] shadow-[6px_6px_0_0_var(--ink-navy)]">
          <TapeStrip className="-top-3 left-8 -rotate-3" />
          <TapeStrip className="-top-3 right-8 rotate-2 hidden sm:block" />

          <div className="bg-chalkboard flex flex-wrap items-center justify-between gap-3 rounded-t-[14px] border-b-2 border-[var(--ink-navy)] px-6 py-3 text-[var(--bg-surface)]">
            <div className="flex items-center gap-2">
              <BackpackIcon size={16} className="text-[var(--accent-pencil)]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-widest">
                CampusConnect · Official Student Card
              </span>
            </div>
            <span className="font-mono text-xs text-[var(--accent-pencil)]">
              ID #CC-{String(user.id).padStart(4, "0")}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-5">
                <div className="relative flex h-20 w-20 shrink-0 -rotate-3 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--ink-navy)] bg-[var(--accent-pencil)] font-display text-2xl font-bold text-[var(--ink-navy)] shadow-[3px_3px_0_0_var(--ink-navy)]">
                  {user.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt={`${user.firstName} ${user.lastName}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                      {user.firstName} {user.lastName}
                    </h1>
                    <StickerBadge
                      tone={user.emailVerified ? "green" : "orange"}
                      rotate={-1}
                    >
                      {user.emailVerified ? "Verified Student" : "Verify Email"}
                    </StickerBadge>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
                    {user.email}
                  </p>
                  <p className="mt-1.5 font-mono text-xs font-semibold text-[var(--ink-chalkboard)]">
                    Student since {formatMonthYear(user.createdAt)}
                    {user.school ? ` · ${user.school}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <ButtonLink href="/Marketplace" variant="secondary" size="sm">
                  Shop
                </ButtonLink>
                <Button
                  variant="destructiveOutline"
                  size="sm"
                  onClick={handleSignOutClick}
                >
                  <LogOutIcon size={15} />
                  <span>Sign out</span>
                </Button>
              </div>
            </div>

            {/* Navigation Tabs inside the ID dossier */}
            <div
              role="tablist"
              aria-label="Profile sections"
              className="mt-7 flex gap-2 overflow-x-auto border-t-2 border-[var(--border-rule)] pt-5"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => switchTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-chalkboard)] ${
                      selected
                        ? "border-[var(--ink-navy)] bg-[var(--accent-pencil)] text-[var(--ink-navy)] shadow-[2px_2px_0_0_var(--ink-navy)]"
                        : "border-[var(--border-rule)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:border-[var(--ink-navy)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tab Panel Body */}
        {activeTab === "details" && (
          <section
            role="tabpanel"
            aria-label="Student Details"
            className="bg-graph-grid rounded-2xl border-2 border-[var(--ink-navy)] p-6 shadow-[4px_4px_0_0_var(--ink-navy)] sm:p-8"
          >
            <div className="border-b-2 border-[var(--border-rule)] pb-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
                Academic Record
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                Details &amp; Campus Info
              </h2>
            </div>

            <form onSubmit={handleSaveDetails} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-firstName"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    First name
                  </label>
                  <input
                    id="profile-firstName"
                    type="text"
                    value={detailsForm.firstName}
                    onChange={(e) =>
                      setDetailsForm({ ...detailsForm, firstName: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-xs font-medium text-[var(--accent-margin)]">
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-lastName"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Last name
                  </label>
                  <input
                    id="profile-lastName"
                    type="text"
                    value={detailsForm.lastName}
                    onChange={(e) =>
                      setDetailsForm({ ...detailsForm, lastName: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-xs font-medium text-[var(--accent-margin)]">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Phone number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    placeholder="e.g. +234 801 234 5678"
                    value={detailsForm.phone}
                    onChange={(e) =>
                      setDetailsForm({ ...detailsForm, phone: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-level"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Level / Year
                  </label>
                  <select
                    id="profile-level"
                    value={detailsForm.level}
                    onChange={(e) =>
                      setDetailsForm({ ...detailsForm, level: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  >
                    <option value="">Select level</option>
                    <option value="100 Level">100 Level</option>
                    <option value="200 Level">200 Level</option>
                    <option value="300 Level">300 Level</option>
                    <option value="400 Level">400 Level</option>
                    <option value="500 Level">500 Level</option>
                    <option value="600 Level">600 Level</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-school"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    School / University
                  </label>
                  <input
                    id="profile-school"
                    type="text"
                    placeholder="e.g. University of Benin"
                    value={detailsForm.school}
                    onChange={(e) =>
                      setDetailsForm({ ...detailsForm, school: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  />
                  {fieldErrors.school && (
                    <p className="mt-1 text-xs font-medium text-[var(--accent-margin)]">
                      {fieldErrors.school}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-department"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Department
                  </label>
                  <input
                    id="profile-department"
                    type="text"
                    placeholder="e.g. Computer Engineering"
                    value={detailsForm.department}
                    onChange={(e) =>
                      setDetailsForm({
                        ...detailsForm,
                        department: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--ink-chalkboard)]"
                  />
                  {fieldErrors.department && (
                    <p className="mt-1 text-xs font-medium text-[var(--accent-margin)]">
                      {fieldErrors.department}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--border-rule)] pt-5">
                <p className="text-xs text-[var(--ink-secondary)]">
                  Shown only where you list items, hostels, or join groups.
                </p>
                <Button
                  type="submit"
                  variant={savedRecent ? "accent" : "primary"}
                  size="md"
                  loading={savingDetails}
                  loadingLabel="Saving..."
                >
                  {savedRecent ? (
                    <>
                      <CheckIcon size={16} />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <span>Save Details</span>
                  )}
                </Button>
              </div>
            </form>
          </section>
        )}

        {activeTab === "orders" && (
          <section
            role="tabpanel"
            aria-label="Order History"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
                  Receipts
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                  Recent Campus Orders
                </h2>
              </div>
              <ButtonLink href="/orders" variant="secondary" size="sm">
                Full Orders Page
              </ButtonLink>
            </div>

            {ordersLoading ? (
              <div className="space-y-3">
                <div className="h-32 animate-pulse rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] motion-reduce:animate-none" />
                <div className="h-32 animate-pulse rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] motion-reduce:animate-none" />
              </div>
            ) : ordersError ? (
              <ErrorState
                title="Couldn't load your receipts"
                message={ordersError}
                onRetry={loadOrders}
              />
            ) : orders.length === 0 ? (
              <EmptyState
                title="No orders packed yet"
                description="Your bag receipts and verified Stripe checkout orders will be stapled right here after your first order."
                actionLabel="Browse School Gear"
                onAction={() => router.push("/Marketplace")}
              />
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] p-5 shadow-[3px_3px_0_0_var(--ink-navy)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-rule)] pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[var(--ink-primary)]">
                          Receipt #{order.id}
                        </span>
                        <span
                          className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                            statusBadgeStyles[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xs text-[var(--ink-muted)]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                        <p className="font-mono text-lg font-bold text-[var(--ink-chalkboard)]">
                          {formatNaira(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                    <ul className="mt-3 divide-y divide-[var(--border-rule)]/70">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between py-2 text-sm"
                        >
                          <span className="font-medium text-[var(--ink-primary)]">
                            {item.title}{" "}
                            <span className="font-mono text-xs text-[var(--ink-muted)]">
                              ×{item.quantity}
                            </span>
                          </span>
                          <span className="font-mono font-semibold text-[var(--ink-primary)]">
                            {formatNaira(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "wishlist" && (
          <section
            role="tabpanel"
            aria-label="Wishlist"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
                  Bookmarked Gear
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                  Saved Wishlist
                </h2>
              </div>
              <ButtonLink href="/Marketplace" variant="secondary" size="sm">
                Discover More
              </ButtonLink>
            </div>

            {wishlist.length === 0 ? (
              <EmptyState
                title="Your wishlist bookmark is empty"
                description="Tap the heart icon on any backpack, book, or desk item in the Marketplace to save it for later."
                actionLabel="Browse Marketplace"
                onAction={() => router.push("/Marketplace")}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {wishlist.map((item) => (
                  <article
                    key={item.id}
                    className="flex gap-4 rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_0_var(--ink-navy)]"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--border-rule)]">
                      <ListingImage
                        src={item.image}
                        alt={item.title}
                        sizes="96px"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                          {item.category} · {item.condition}
                        </p>
                        <h3 className="font-display truncate text-base font-bold text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                        <p className="font-mono text-sm font-bold text-[var(--ink-chalkboard)]">
                          {formatNaira(item.price)}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => addToCart(item)}
                        >
                          Pack in bag
                        </Button>
                        <Button
                          variant="destructiveOutline"
                          size="iconSm"
                          onClick={() => handleRemoveWishlist(item)}
                          aria-label={`Remove ${item.title} from wishlist`}
                        >
                          <TrashIcon size={15} />
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "addresses" && (
          <section
            role="tabpanel"
            aria-label="Campus Drop-off Addresses"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
                  Drop-off Spots
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                  Saved Campus Addresses
                </h2>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowAddressForm((prev) => !prev)}
              >
                <PlusIcon size={15} />
                <span>{showAddressForm ? "Cancel" : "Add Spot"}</span>
              </Button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="bg-graph-grid space-y-4 rounded-xl border-2 border-[var(--ink-navy)] p-5 shadow-[3px_3px_0_0_var(--ink-navy)]"
              >
                {addressError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[var(--accent-margin)]/40 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--accent-margin)]"
                  >
                    {addressError}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="addr-label"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Spot label
                    </label>
                    <input
                      id="addr-label"
                      type="text"
                      placeholder="e.g. Hostel Room or Main Gate"
                      value={addressDraft.label}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, label: e.target.value })
                      }
                      className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-chalkboard)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="addr-recipient"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Recipient name
                    </label>
                    <input
                      id="addr-recipient"
                      type="text"
                      placeholder="e.g. Chinedu Okafor"
                      value={addressDraft.recipient}
                      onChange={(e) =>
                        setAddressDraft({
                          ...addressDraft,
                          recipient: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-chalkboard)]"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="addr-area"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Campus Gate / Zone
                    </label>
                    <input
                      id="addr-area"
                      type="text"
                      placeholder="e.g. Ugbowo Main Gate"
                      value={addressDraft.campusArea}
                      onChange={(e) =>
                        setAddressDraft({
                          ...addressDraft,
                          campusArea: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-chalkboard)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="addr-phone"
                      className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Phone number
                    </label>
                    <input
                      id="addr-phone"
                      type="tel"
                      placeholder="e.g. +234 80..."
                      value={addressDraft.phone}
                      onChange={(e) =>
                        setAddressDraft({ ...addressDraft, phone: e.target.value })
                      }
                      className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-chalkboard)]"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="addr-details"
                    className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    Room / Building note
                  </label>
                  <input
                    id="addr-details"
                    type="text"
                    placeholder="e.g. Hall 3, Block B, Room 14"
                    value={addressDraft.details}
                    onChange={(e) =>
                      setAddressDraft({ ...addressDraft, details: e.target.value })
                    }
                    className="w-full rounded-lg border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-chalkboard)]"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" size="md">
                    Save Spot
                  </Button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <EmptyState
                title="No saved drop-off spots"
                description="Save your hostel hall or campus gate pickup spot for faster meetups."
                actionLabel="Add First Spot"
                onAction={() => setShowAddressForm(true)}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <article
                    key={addr.id}
                    className="rounded-xl border-2 border-[var(--ink-navy)] bg-[var(--bg-surface)] p-5 shadow-[3px_3px_0_0_var(--ink-navy)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                            {addr.label}
                          </h3>
                          {addr.isDefault && (
                            <StickerBadge tone="yellow" rotate={-1}>
                              Default
                            </StickerBadge>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                          {addr.recipient}
                        </p>
                      </div>
                      <Button
                        variant="destructiveOutline"
                        size="iconSm"
                        onClick={() => handleDeleteAddress(addr)}
                        aria-label={`Delete ${addr.label} address`}
                      >
                        <TrashIcon size={15} />
                      </Button>
                    </div>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                      {addr.details} · {addr.campusArea}
                    </p>
                    {addr.phone && (
                      <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                        {addr.phone}
                      </p>
                    )}
                    {!addr.isDefault && (
                      <div className="mt-4">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                        >
                          Make Default
                        </Button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "security" && (
          <section
            role="tabpanel"
            aria-label="Account Security"
            className="bg-graph-grid space-y-6 rounded-2xl border-2 border-[var(--ink-navy)] p-6 shadow-[4px_4px_0_0_var(--ink-navy)] sm:p-8"
          >
            <div className="border-b-2 border-[var(--border-rule)] pb-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-bus)]">
                Locker Protection
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                Security &amp; Sign-in
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Email Verification
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-[var(--ink-chalkboard)]">
                  {user.emailVerified
                    ? "Verified Student Email"
                    : "Verification Pending"}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Signed in as {user.email}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Session Cookie
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-[var(--ink-primary)]">
                  httpOnly Encrypted Session
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Protected against client-side script access.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] p-4">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                  Reset or update password
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Request a secure password reset link sent to your inbox.
                </p>
              </div>
              <ButtonLink href="/forgot-password" variant="secondary" size="sm">
                Reset Password
              </ButtonLink>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--accent-margin)]/40 bg-red-50/70 p-4">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--accent-margin)]">
                  End active session
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Sign out safely on shared library or lab computers.
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleSignOutClick}
              >
                <LogOutIcon size={15} />
                <span>Sign out</span>
              </Button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[var(--bg-paper)] px-4 py-12">
          <div className="mx-auto max-w-4xl">
            <div className="h-44 animate-pulse rounded-2xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)]" />
          </div>
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
