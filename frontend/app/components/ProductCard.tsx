"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartContent";
import { useToast } from "./ToastProvider";
import { Button } from "./Button";
import ListingImage from "./ListingImage";
import { CartIcon, HeartIcon, PinIcon, PlusIcon } from "./Icons";
import { formatNaira } from "../lib/format";
import {
  readWishlist,
  WishlistItem,
  writeWishlist,
} from "../lib/studentPrefs";

type Product = {
  id: number;
  title: string;
  price: number;
  image?: string | null;
  category: string;
  condition: string;
  location: string;
  description?: string;
};

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart, cart } = useCart();
  const toast = useToast();
  const [saved, setSaved] = useState(false);

  const inCartItem = cart.find((item) => item.id === product.id);
  const inBagQty = inCartItem?.quantity ?? 0;

  useEffect(() => {
    const syncWishlist = () => {
      const list = readWishlist();
      setSaved(list.some((item) => item.id === product.id));
    };
    const timer = setTimeout(syncWishlist, 0);
    window.addEventListener("cc-wishlist-change", syncWishlist);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("cc-wishlist-change", syncWishlist);
    };
  }, [product.id]);

  const toggleWishlist = () => {
    const list = readWishlist();
    const exists = list.some((item) => item.id === product.id);
    if (exists) {
      const next = list.filter((item) => item.id !== product.id);
      writeWishlist(next);
      setSaved(false);
      toast.info(
        "Removed from wishlist",
        product.title,
        `wishlist-${product.id}`
      );
    } else {
      const entry: WishlistItem = {
        id: product.id,
        title: product.title,
        price: product.price,
        category: product.category,
        condition: product.condition,
        location: product.location,
        image: product.image ?? null,
      };
      writeWishlist([entry, ...list]);
      setSaved(true);
      toast.success(
        "Saved to wishlist",
        product.title,
        `wishlist-${product.id}`
      );
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border-2 border-[var(--border-rule)] bg-[var(--bg-surface)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--ink-navy)] hover:shadow-[4px_4px_0_0_var(--ink-navy)] motion-reduce:hover:translate-y-0">
      <div className="relative h-52 w-full">
        <Link
          href={`/Marketplace/${product.id}`}
          className="relative block h-full w-full"
        >
          <ListingImage
            src={product.image}
            alt={product.title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        <Button
          variant={saved ? "accent" : "secondary"}
          size="iconSm"
          onClick={toggleWishlist}
          aria-label={
            saved
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={saved}
          className="!absolute right-2.5 top-2.5"
        >
          <HeartIcon
            size={16}
            className={saved ? "fill-current" : ""}
          />
        </Button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-md border border-[var(--border-rule)] bg-[var(--bg-linen)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink-primary)]">
            {product.category}
          </span>

          <span className="font-mono text-xs text-[var(--ink-muted)]">
            {product.condition}
          </span>
        </div>

        <Link href={`/Marketplace/${product.id}`}>
          <h3 className="font-display truncate text-lg font-semibold text-[var(--ink-primary)] hover:text-[var(--ink-chalkboard)]">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1 font-mono text-lg font-bold text-[var(--ink-chalkboard)]">
          {formatNaira(product.price)}
        </p>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
          <PinIcon size={14} className="shrink-0 text-[var(--ink-muted)]" />
          <span className="truncate">{product.location}</span>
        </p>

        {product.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-[var(--ink-secondary)]">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Button
            variant={inBagQty > 0 ? "accent" : "primary"}
            size="md"
            fullWidth
            onClick={() => addToCart(product)}
          >
            {inBagQty > 0 ? (
              <>
                <PlusIcon size={15} />
                <span>In bag ({inBagQty}) · Add 1 more</span>
              </>
            ) : (
              <>
                <CartIcon size={16} />
                <span>Add to bag</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
