"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { useToast } from "../components/ToastProvider";
import { Button } from "../components/Button";
import ProductCard from "../components/ProductCard";
import { fetchApi, getListings, MarketplaceListingDto } from "../lib/api";
import {
  CameraIcon,
  CloseIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/Icons";
import {
  EmptyState,
  ErrorState,
  ListingGridSkeleton,
} from "../components/StateViews";

type Product = {
  id: number;
  title: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  image?: string | null;
  description?: string;
};

const categories = [
  "All",
  "Electronics",
  "Books",
  "Fashion",
  "Furniture",
  "Gaming",
  "Others",
];


const Marketplace = () => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSellForm, setShowSellForm] = useState(false);
  const [sortOption, setSortOption] = useState("Newest");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "Electronics",
    condition: "New",
    location: "",
    description: "",
    image: null as File | null,
  });

  const [imagePreview, setImagePreview] = useState("");

  const formatListings = useCallback(
    (listings: MarketplaceListingDto[]): Product[] =>
      listings.map((listing) => ({
        id: listing.id,
        title: listing.title,
        price: Number(listing.price),
        category: listing.category,
        condition: listing.condition,
        location: listing.location,
        description: listing.description,
        image: listing.image,
      })),
    []
  );

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const listings = await getListings();
      setProducts(formatListings(listings));
    } catch (err) {
      console.error("Failed to load listings:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load marketplace listings."
      );
    } finally {
      setLoading(false);
    }
  }, [formatListings]);

  useEffect(() => {
    const controller = new AbortController();
    getListings(controller.signal)
      .then((listings) => {
        setProducts(formatListings(listings));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load listings:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load marketplace listings."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => {
      controller.abort();
    };
  }, [formatListings]);

  const filteredProducts = [...products]
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        product.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        product.category
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        product.location
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOption === "Price: Low to High") {
        return a.price - b.price;
      }

      if (sortOption === "Price: High to Low") {
        return b.price - a.price;
      }

      return b.id - a.id;
    });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Invalid file", "Please select a PNG, JPG, or WEBP image.", "mkt-img-type");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("File too large", "Image size must be less than 5MB.", "mkt-img-size");
      return;
    }

    setFormData({
      ...formData,
      image: file,
    });

    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setFormData({
      ...formData,
      image: null,
    });

    setImagePreview("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.warning("Sign in required", "Please log in to sell an item.", "mkt-auth");
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();

      data.append("title", formData.title);
      data.append("price", formData.price);
      data.append("category", formData.category);
      data.append("condition", formData.condition);
      data.append("location", formData.location);
      data.append("description", formData.description);

      if (formData.image) {
        data.append("image", formData.image);
      }

      const result = await fetchApi<MarketplaceListingDto>("/marketplace", {
        method: "POST",
        body: data,
      });

      const newProduct: Product = {
        id: result.id,
        title: result.title,
        price: Number(result.price),
        category: result.category,
        condition: result.condition,
        location: result.location,
        description: result.description,
        image: result.image,
      };

      setProducts((prev) => [newProduct, ...prev]);

      setFormData({
        title: "",
        price: "",
        category: "Electronics",
        condition: "New",
        location: "",
        description: "",
        image: null,
      });

      setImagePreview("");
      setShowSellForm(false);
      setSelectedCategory("All");

      toast.success("Item listed!", `${newProduct.title} is now on the noticeboard.`);
    } catch (error) {
      console.error(error);

      toast.error(
        "Couldn't list item",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 md:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8 border-b border-[#ddd6c7] pb-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
                Section A
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold text-[#181815] md:text-4xl">
                Marketplace
              </h1>

              <p className="mt-2 max-w-xl text-sm text-[#57544d]">
                Buy and sell items within your campus community.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => setShowSellForm(true)}
            >
              <PlusIcon size={16} />
              <span>Sell an Item</span>
            </Button>
          </div>
        </section>

        <section className="mb-6">
          <div className="relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search marketplace items
            </label>
            <input
              id="marketplace-search"
              type="text"
              placeholder="Search for items, categories, or campus gates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] py-3 pl-11 pr-4 text-sm text-[#181815] placeholder:text-[#7a756b] focus:border-[#1b4332] focus:outline-none"
            />

            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a756b]">
              <SearchIcon size={18} />
            </span>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "accent" : "secondary"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="whitespace-nowrap"
              >
                {category}
              </Button>
            ))}
          </div>
        </section>

        <section className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#181815]">
              {selectedCategory === "All"
                ? "Latest Listings"
                : `${selectedCategory} Listings`}
            </h2>

            <p className="mt-1 font-mono text-xs text-[#7a756b]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "item" : "items"} available
            </p>
          </div>

          <select
            aria-label="Sort listings"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="hidden rounded-lg border border-[#ddd6c7] bg-[#fffdf9] px-3.5 py-2 text-sm text-[#181815] outline-none focus:border-[#1b4332] md:block"
          >
            <option>Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </section>

        <section>
          {loading ? (
            <ListingGridSkeleton count={8} />
          ) : error ? (
            <ErrorState
              title="Could not load marketplace listings"
              message={error}
              onRetry={loadListings}
            />
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No products found"
              description={
                selectedCategory !== "All" || searchQuery
                  ? "Try clearing your search or switching categories."
                  : "No items have been listed in the marketplace yet."
              }
              actionLabel={
                selectedCategory !== "All" || searchQuery
                  ? "Reset filters"
                  : undefined
              }
              onAction={
                selectedCategory !== "All" || searchQuery
                  ? () => {
                      setSelectedCategory("All");
                      setSearchQuery("");
                    }
                  : undefined
              }
            />
          )}
        </section>
      </div>

      {showSellForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#ede8dc] pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#181815]">
                  Sell an Item
                </h2>

                <p className="mt-1 text-sm text-[#57544d]">
                  Add the details of the item you want to sell.
                </p>
              </div>

              <Button
                variant="secondary"
                size="iconSm"
                aria-label="Close modal"
                onClick={() => setShowSellForm(false)}
              >
                <CloseIcon size={16} />
              </Button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Item Name
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. iPhone 12"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 450000"
                  min="0"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                  >
                    {categories
                      .filter(
                        (category) => category !== "All"
                      )
                      .map((category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Condition
                  </label>

                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                  >
                    <option value="New">New</option>
                    <option value="Like New">
                      Like New
                    </option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. UNIBEN"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Item Image
                </label>

                {!imagePreview ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c7beab] bg-[#f6f3ec] px-6 py-10 transition hover:border-[#1b4332]">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-[#ddd6c7] bg-[#fffdf9] text-[#1b4332]">
                      <CameraIcon size={20} />
                    </div>

                    <p className="text-sm font-medium text-[#181815]">
                      Click to upload an image
                    </p>

                    <p className="mt-1 text-xs text-[#7a756b]">
                      PNG, JPG or WEBP · Max 5MB
                    </p>

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative h-64 overflow-hidden rounded-xl border border-[#ddd6c7]">
                    <Image
                      src={imagePreview}
                      alt="Selected item"
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={removeImage}
                      className="!absolute right-3 top-3"
                    >
                      <TrashIcon size={14} />
                      <span>Remove</span>
                    </Button>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your item..."
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setShowSellForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={submitting}
                  loadingLabel="Posting..."
                >
                  <PlusIcon size={16} />
                  <span>Add Item</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Marketplace;
