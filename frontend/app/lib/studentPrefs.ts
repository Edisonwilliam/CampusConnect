export type WishlistItem = {
  id: number;
  title: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  image?: string | null;
};

export type SavedAddress = {
  id: string;
  label: string;
  recipient: string;
  campusArea: string;
  details: string;
  phone: string;
  isDefault: boolean;
};

const WISHLIST_KEY = "cc_wishlist_v1";
const ADDRESSES_KEY = "cc_addresses_v1";

export function readWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeWishlist(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("cc-wishlist-change"));
  } catch {
    // Ignore quota failures
  }
}

export function readAddresses(): SavedAddress[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ADDRESSES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeAddresses(items: SavedAddress[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADDRESSES_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota failures
  }
}
