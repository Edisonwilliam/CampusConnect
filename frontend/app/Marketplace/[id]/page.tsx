"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../components/AuthProvider";
import { useCart } from "../../components/CartContent";
import { useToast } from "../../components/ToastProvider";
import { useConfirm } from "../../components/ConfirmModal";
import {
  Button,
  ButtonLink,
  QuantityStepper,
} from "../../components/Button";
import ListingImage from "../../components/ListingImage";
import { DetailSkeleton, ErrorState } from "../../components/StateViews";
import { fetchApi, MarketplaceListingDto } from "../../lib/api";
import { formatNaira } from "../../lib/format";
import {
  ArrowLeftIcon,
  CartIcon,
  CheckIcon,
  PencilIcon,
  PinIcon,
  TrashIcon,
} from "../../components/Icons";

type Product = {
id: number;
title: string;
price: number;
category: string;
condition: string;
location: string;
image?: string | null;
description: string;
sellerId: number;
};


const ProductDetails = () => {
const params = useParams();
const router = useRouter();
const { user } = useAuth();
const { addToCart } = useCart();
const toast = useToast();
const { confirm } = useConfirm();

const [product, setProduct] = useState<Product | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [deleting, setDeleting] = useState(false);
const [editing, setEditing] = useState(false);
const [saving, setSaving] = useState(false);
const [quantity, setQuantity] = useState(1);
const [addedToCart, setAddedToCart] = useState(false);

const [editData, setEditData] = useState({
title: "",
price: "",
category: "",
condition: "",
location: "",
description: "",
});

const loadProduct = useCallback(async () => {
  if (!params.id) return;
  setLoading(true);
  setError(null);
  try {
    const data = await fetchApi<MarketplaceListingDto>(
      `/marketplace/${params.id}`,
      { cache: "no-store" }
    );

    const formattedProduct: Product = {
      id: data.id,
      title: data.title,
      price: Number(data.price),
      category: data.category,
      condition: data.condition,
      location: data.location,
      description: data.description,
      sellerId: data.sellerId,
      image: data.image || null,
    };

    setProduct(formattedProduct);

    setEditData({
      title: data.title,
      price: String(data.price),
      category: data.category,
      condition: data.condition,
      location: data.location,
      description: data.description,
    });
  } catch (err) {
    console.error("Failed to load product:", err);
    const msg = err instanceof Error ? err.message : "Failed to load product";
    if (!msg.toLowerCase().includes("not found")) {
      setError(msg);
    }
    setProduct(null);
  } finally {
    setLoading(false);
  }
}, [params.id]);

useEffect(() => {
  if (!params.id) return;
  const controller = new AbortController();
  fetchApi<MarketplaceListingDto>(`/marketplace/${params.id}`, {
    cache: "no-store",
    signal: controller.signal,
  })
    .then((data) => {
      setProduct({
        id: data.id,
        title: data.title,
        price: Number(data.price),
        category: data.category,
        condition: data.condition,
        location: data.location,
        description: data.description,
        sellerId: data.sellerId,
        image: data.image || null,
      });
      setEditData({
        title: data.title,
        price: String(data.price),
        category: data.category,
        condition: data.condition,
        location: data.location,
        description: data.description,
      });
    })
    .catch((err) => {
      if (controller.signal.aborted) return;
      console.error("Failed to load product:", err);
      const msg = err instanceof Error ? err.message : "Failed to load product";
      if (!msg.toLowerCase().includes("not found")) {
        setError(msg);
      }
      setProduct(null);
    })
    .finally(() => {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    });
  return () => {
    controller.abort();
  };
}, [params.id]);

const canManage =
!!user &&
!!product &&
(user.role === "admin" || user.id === product.sellerId);

const handleDelete = async () => {
if (!product) return;


const confirmed = await confirm({
  title: "Delete this listing?",
  description: `Permanently delete "${product.title}" from the CampusConnect Marketplace? This cannot be undone.`,
  confirmLabel: "Delete Listing",
  cancelLabel: "Keep Listing",
  tone: "destructive",
});

if (!confirmed) return;

try {
  setDeleting(true);

  await fetchApi(`/marketplace/${product.id}`, {
    method: "DELETE",
  });

  toast.success("Listing deleted", product.title);
  router.push("/Marketplace");
  router.refresh();
} catch (error) {
  console.error("Failed to delete listing:", error);

  toast.error(
    "Couldn't delete listing",
    error instanceof Error ? error.message : "Failed to delete listing"
  );
} finally {
  setDeleting(false);
}


};

const handleEdit = async () => {
if (!product) return;


try {
  setSaving(true);

  const data = await fetchApi<MarketplaceListingDto>(
    `/marketplace/${product.id}`,
    {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: editData.title,
      price: Number(editData.price),
      category: editData.category,
      condition: editData.condition,
      location: editData.location,
      description: editData.description,
    }),
  });

  setProduct({
    ...product,
    title: data.title,
    price: Number(data.price),
    category: data.category,
    condition: data.condition,
    location: data.location,
    description: data.description,
    image: data.image || "/placeholder.svg",
  });

  toast.success("Listing updated", data.title);
  setEditing(false);
} catch (error) {
  console.error("Failed to update listing:", error);

  toast.error(
    "Couldn't update listing",
    error instanceof Error ? error.message : "Failed to update listing"
  );
} finally {
  setSaving(false);
}


};

const handleAddToCart = () => {
if (!product) return;


addToCart(
  {
    id: product.id,
    title: product.title,
    price: product.price,
    category: product.category,
    condition: product.condition,
    location: product.location,
    image: product.image || "/placeholder.svg",
  },
  quantity
);

setAddedToCart(true);

setTimeout(() => {
  setAddedToCart(false);
}, 2000);


};

if (loading) {
return (
  <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8 lg:px-16">
    <div className="mx-auto max-w-6xl">
      <DetailSkeleton />
    </div>
  </main>
);
}

if (error) {
return (
  <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8 lg:px-16">
    <div className="mx-auto max-w-4xl">
      <ErrorState
        title="Could not load product"
        message={error}
        onRetry={loadProduct}
      />
    </div>
  </main>
);
}

if (!product) {
return ( <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4"> <div className="text-center"> <h1 className="text-2xl font-bold text-gray-900">
Product not found </h1>


      <ButtonLink href="/Marketplace" variant="primary" size="md" className="mt-4">
        Back to Marketplace
      </ButtonLink>
    </div>
  </main>
);


}

return ( <main className="min-h-screen bg-[#f6f3ec] px-4 py-8 md:px-8 lg:px-16"> <div className="mx-auto max-w-6xl"> <Link
       href="/Marketplace"
       className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#57544d] hover:text-[#1b4332]"
     >
<ArrowLeftIcon size={16} /> Back to Marketplace </Link>


    <div className="grid overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] md:grid-cols-2">
      <div className="relative h-[350px] md:h-[550px]">
        <ListingImage
          src={product.image}
          alt={product.title}
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>

      <div className="flex flex-col p-6 md:p-10">
        {editing ? (
          <>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Listing
            </h1>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Title
                </label>

                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      title: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Price
                </label>

                <input
                  type="number"
                  value={editData.price}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      price: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Category
                </label>

                <select
                  value={editData.category}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      category: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                >
                  <option value="Electronics">
                    Electronics
                  </option>
                  <option value="Books">Books</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Condition
                </label>

                <select
                  value={editData.condition}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      condition: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                >
                  <option value="New">New</option>
                  <option value="Used">Used</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  type="text"
                  value={editData.location}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      location: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={editData.description}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      description: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  loading={saving}
                  loadingLabel="Saving..."
                  onClick={handleEdit}
                  className="flex-1"
                >
                  Save Changes
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-md bg-[#ede8dc] px-3 py-1 font-mono text-xs font-medium text-[#181815]">
                {product.category}
              </span>

              <span className="font-mono text-xs text-[#7a756b]">
                {product.condition}
              </span>
            </div>

            <h1 className="font-display text-3xl font-semibold text-[#181815] md:text-4xl">
              {product.title}
            </h1>

            <p className="mt-4 font-mono text-3xl font-semibold text-[#1b4332]">
              {formatNaira(product.price)}
            </p>

            <div className="mt-6 border-t border-[#ede8dc] pt-6">
              <p className="font-mono text-xs uppercase tracking-wider text-[#7a756b]">
                Location
              </p>

              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-[#181815]">
                <PinIcon size={15} className="text-[#7a756b]" />
                {product.location}
              </p>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-6">
              <p className="text-sm font-medium text-gray-500">
                Description
              </p>

              <p className="mt-2 leading-7 text-gray-600">
                {product.description}
              </p>
            </div>

            {canManage && (
              <div className="mb-3 mt-6 flex gap-3 border-t border-[var(--border-rule)] pt-6">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setEditing(true)}
                  className="flex-1"
                >
                  <PencilIcon size={15} />
                  <span>Edit Listing</span>
                </Button>

                <Button
                  variant="destructive"
                  size="md"
                  loading={deleting}
                  loadingLabel="Deleting..."
                  onClick={handleDelete}
                  className="flex-1"
                >
                  <TrashIcon size={15} />
                  <span>Delete</span>
                </Button>
              </div>
            )}

            <div className="mt-6 border-t border-[var(--border-rule)] pt-6">
              <p className="mb-3 text-sm font-semibold text-[var(--ink-secondary)]">
                Quantity
              </p>

              <QuantityStepper
                value={quantity}
                min={1}
                max={20}
                itemLabel={product.title}
                onDecrease={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                onIncrease={() =>
                  setQuantity((current) => Math.min(20, current + 1))
                }
              />

              <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                Total:{" "}
                <span className="font-mono font-bold text-[var(--ink-primary)]">
                  {formatNaira(product.price * quantity)}
                </span>
              </p>
            </div>

            <Button
              variant={addedToCart ? "accent" : "primary"}
              size="lg"
              fullWidth
              onClick={handleAddToCart}
              className="mt-6"
            >
              {addedToCart ? (
                <>
                  <CheckIcon size={16} />
                  <span>
                    Packed {quantity} {quantity === 1 ? "Item" : "Items"} in Bag
                  </span>
                </>
              ) : (
                <>
                  <CartIcon size={16} />
                  <span>
                    Add {quantity} {quantity === 1 ? "Item" : "Items"} to Bag
                  </span>
                </>
              )}
            </Button>
          </>
        )}
      </div>
    </div>
  </div>
</main>


);
};

export default ProductDetails;
