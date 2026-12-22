"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { useToast } from "../components/ToastProvider";
import { Button, ButtonLink } from "../components/Button";
import ListingImage from "../components/ListingImage";
import {
  CameraIcon,
  CloseIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/Icons";
import {
  EmptyState,
  ErrorState,
  ListingGridSkeleton,
} from "../components/StateViews";
import { fetchApi } from "../lib/api";
import { formatNaira } from "../lib/format";

type Accommodation = {
  id: number;
  title: string;
  price: number;
  type: string;
  location: string;
  image?: string;
  description: string;
  contact: string;
  ownerId: number;
  ownerName: string;
};

type AccommodationDto = {
  id: number;
  title: string;
  price: number | string;
  type: string;
  location: string;
  image?: string;
  description: string;
  contact: string;
  ownerId: number;
  ownerName: string;
};

const accommodationTypes = [
  "All",
  "Hostel",
  "Apartment",
  "Room",
  "Self Contain",
];

const Accommodation = () => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [accommodations, setAccommodations] = useState<
    Accommodation[]
  >([]);
  const [submitting, setSubmitting] = useState(false);

  const [selectedType, setSelectedType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    type: "Hostel",
    location: "",
    contact: "",
    description: "",
    image: null as File | null,
  });

  const [imagePreview, setImagePreview] = useState("");

  const formatAccommodations = useCallback(
    (data: AccommodationDto[]): Accommodation[] =>
      data.map((item) => ({
        id: item.id,
        title: item.title,
        price: Number(item.price),
        type: item.type,
        location: item.location,
        image: item.image,
        description: item.description,
        contact: item.contact,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
      })),
    []
  );

  const loadAccommodations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<AccommodationDto[]>("/accommodation", {
        cache: "no-store",
      });
      setAccommodations(formatAccommodations(data));
    } catch (err) {
      console.error("Failed to load accommodations:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load accommodation listings."
      );
    } finally {
      setLoading(false);
    }
  }, [formatAccommodations]);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi<AccommodationDto[]>("/accommodation", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        setAccommodations(formatAccommodations(data));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load accommodations:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load accommodation listings."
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
  }, [formatAccommodations]);

  const filteredAccommodations = accommodations.filter(
    (item) => {
      const matchesType =
        selectedType === "All" ||
        item.type === selectedType;

      const matchesSearch =
        item.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        item.location
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        item.type
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchesType && matchesSearch;
    }
  );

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
      toast.warning("Invalid file", "Please select a PNG, JPG, or WEBP image.", "acc-img-type");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("File too large", "Image size must be less than 5MB.", "acc-img-size");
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

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.warning("Sign in required", "Please log in to list accommodation.", "acc-auth");
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();

      data.append("title", formData.title);
      data.append("price", formData.price);
      data.append("type", formData.type);
      data.append("location", formData.location);
      data.append("contact", formData.contact);
      data.append("description", formData.description);

      if (formData.image) {
        data.append("image", formData.image);
      }

      const result = await fetchApi<AccommodationDto>("/accommodation", {
        method: "POST",
        body: data,
      });

      const newAccommodation: Accommodation = {
        id: result.id,
        title: result.title,
        price: Number(result.price),
        type: result.type,
        location: result.location,
        image: result.image,
        description: result.description,
        contact: result.contact,
        ownerId: result.ownerId,
        ownerName: result.ownerName,
      };

      setAccommodations((prev) => [
        newAccommodation,
        ...prev,
      ]);

      setFormData({
        title: "",
        price: "",
        type: "Hostel",
        location: "",
        contact: "",
        description: "",
        image: null,
      });

      setImagePreview("");
      setShowForm(false);
      setSelectedType("All");

      toast.success("Accommodation listed!", newAccommodation.title);
    } catch (error) {
      console.error(error);

      toast.error(
        "Couldn't list accommodation",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 md:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <section className="mb-8 border-b border-[#ddd6c7] pb-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
                Section B
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold text-[#181815] md:text-4xl">
                Accommodation
              </h1>

              <p className="mt-2 max-w-xl text-sm text-[#57544d]">
                Find affordable accommodation around your campus.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => setShowForm(true)}
            >
              <PlusIcon size={16} />
              <span>List Accommodation</span>
            </Button>

          </div>
        </section>

        {/* Search */}
        <section className="mb-6">
          <div className="relative">
            <label htmlFor="accommodation-search" className="sr-only">
              Search accommodation
            </label>
            <input
              id="accommodation-search"
              type="text"
              placeholder="Search by location, hostel or apartment..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] py-3 pl-11 pr-4 text-sm text-[#181815] placeholder:text-[#7a756b] focus:border-[#1b4332] focus:outline-none"
            />

            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a756b]">
              <SearchIcon size={18} />
            </span>
          </div>
        </section>

        {/* Accommodation Types */}
        <section className="mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {accommodationTypes.map((type) => (
              <Button
                key={type}
                variant={selectedType === type ? "accent" : "secondary"}
                size="sm"
                onClick={() => setSelectedType(type)}
                className="whitespace-nowrap"
              >
                {type}
              </Button>
            ))}
          </div>
        </section>

        {/* Listings Header */}
        <section className="mb-5">
          <h2 className="font-display text-xl font-semibold text-[#181815]">
            {selectedType === "All"
              ? "Available Accommodation"
              : `${selectedType} Accommodation`}
          </h2>

          <p className="mt-1 font-mono text-xs text-[#7a756b]">
            {filteredAccommodations.length}{" "}
            {filteredAccommodations.length === 1
              ? "listing"
              : "listings"}{" "}
            available
          </p>
        </section>

        {/* Listings */}
        <section>
          {loading ? (
            <ListingGridSkeleton
              count={6}
              columns="grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            />
          ) : error ? (
            <ErrorState
              title="Could not load accommodations"
              message={error}
              onRetry={loadAccommodations}
            />
          ) : filteredAccommodations.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {filteredAccommodations.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] transition-colors hover:border-[#1b4332]"
                >

                  <div className="relative h-56 w-full">
                    <ListingImage
                      src={item.image}
                      alt={item.title}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>

                  <div className="p-5">

                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-md bg-[#ede8dc] px-2.5 py-1 font-mono text-[11px] font-medium text-[#181815]">
                        {item.type}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#181815]">
                      {item.title}
                    </h3>

                    <p className="mt-2 font-mono text-lg font-semibold text-[#1b4332]">
                      {formatNaira(item.price)}
                      <span className="font-sans text-xs font-normal text-[#7a756b]">
                        {" "}
                        / year
                      </span>
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#57544d]">
                      <PinIcon size={14} className="shrink-0 text-[#7a756b]" />
                      {item.location}
                    </p>

                    <ButtonLink
                      href={`/accommodation/${item.id}`}
                      variant="primary"
                      size="md"
                      fullWidth
                      className="mt-5"
                    >
                      View Details
                    </ButtonLink>

                  </div>
                </article>
              ))}

            </div>
          ) : (
            <EmptyState
              title="No accommodation found"
              description={
                selectedType !== "All" || searchQuery
                  ? "Try adjusting your search or filter."
                  : "No accommodation options have been listed yet."
              }
              actionLabel={
                selectedType !== "All" || searchQuery
                  ? "Reset filters"
                  : undefined
              }
              onAction={
                selectedType !== "All" || searchQuery
                  ? () => {
                      setSelectedType("All");
                      setSearchQuery("");
                    }
                  : undefined
              }
            />
          )}
        </section>

      </div>

      {/* List Accommodation Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            {/* Modal Header */}
            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  List Accommodation
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add details about the accommodation.
                </p>
              </div>

              <Button
                variant="secondary"
                size="iconSm"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
              >
                <CloseIcon size={16} />
              </Button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Title */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Accommodation Name
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Self Contain Near UNIBEN"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price Per Year
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 350000"
                  min="0"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Accommodation Type
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  <option value="Hostel">
                    Hostel
                  </option>

                  <option value="Apartment">
                    Apartment
                  </option>

                  <option value="Room">
                    Room
                  </option>

                  <option value="Self Contain">
                    Self Contain
                  </option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Ekewan"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Contact */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Contact Number
                </label>

                <input
                  type="tel"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="e.g. 08012345678"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Image */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Accommodation Image
                </label>

                {!imagePreview ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c7beab] bg-[#f6f3ec] px-6 py-10 transition hover:border-[#1b4332]">

                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-[#ddd6c7] bg-[#fffdf9] text-[#1b4332]">
                      <CameraIcon size={20} />
                    </div>

                    <p className="text-sm font-medium text-gray-700">
                      Click to upload an image
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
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
                      alt="Selected accommodation"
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

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the accommodation..."
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setShowForm(false)}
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
                  <span>List Accommodation</span>
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Accommodation;