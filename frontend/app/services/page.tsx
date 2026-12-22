"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { useToast } from "../components/ToastProvider";
import { useConfirm } from "../components/ConfirmModal";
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

type Service = {
  id: number;
  title: string;
  description: string;
  category: string;
  phone: string;
  location: string;
  price: string;
  image?: string;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
  };
};

const categories = [
  "All",
  "Design",
  "Beauty",
  "Repairs",
  "Laundry",
  "Photography",
  "Education",
];

const ServicesPage = () => {
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const { confirm } = useConfirm();

  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "Design",
    description: "",
    phone: "",
    location: "",
    price: "",
    image: null as File | null,
  });

  const [imagePreview, setImagePreview] = useState("");

  const fetchServices = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<Service[]>("/services", {
        cache: "no-store",
        signal,
      });

      setServices(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (signal?.aborted) {
        return;
      }

      console.error("Error fetching services:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load campus services."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi<Service[]>("/services", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        setServices(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Error fetching services:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load campus services."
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
  }, []);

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
      toast.warning("Invalid file", "Please select an image file.", "svc-img-type");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("File too large", "Image size must be less than 5MB.", "svc-img-size");
      e.target.value = "";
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
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.warning("Sign in required", "Please log in to offer a service.", "svc-auth");
      return;
    }

    try {
      setSubmitting(true);

      const data = new FormData();

      data.append("title", formData.title);
      data.append("category", formData.category);
      data.append("description", formData.description);
      data.append("phone", formData.phone);
      data.append("location", formData.location);
      data.append("price", formData.price);

      if (formData.image) {
        data.append("image", formData.image);
      }

      const result = await fetchApi<Service>("/services", {
        method: "POST",
        body: data,
      });

      setServices((prev) => [result, ...prev]);

      setFormData({
        title: "",
        category: "Design",
        description: "",
        phone: "",
        location: "",
        price: "",
        image: null,
      });

      setImagePreview("");
      setShowForm(false);

      toast.success("Service created!", result.title);
    } catch (error) {
      console.error("Error creating service:", error);

      toast.error(
        "Couldn't create service",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (serviceId: number) => {
    if (!isAuthenticated) {
      toast.warning("Sign in required", "Please log in first.", "svc-del-auth");
      return;
    }

    const confirmed = await confirm({
      title: "Delete this service?",
      description:
        "Are you sure you want to remove this campus service listing? Students won't be able to see it anymore.",
      confirmLabel: "Delete Service",
      cancelLabel: "Keep Service",
      tone: "destructive",
    });

    if (!confirmed) return;

    try {
      await fetchApi(`/services/${serviceId}`, {
        method: "DELETE",
      });

      setServices((prev) =>
        prev.filter((service) => service.id !== serviceId)
      );

      toast.success("Service deleted");
    } catch (error) {
      console.error("Error deleting service:", error);

      toast.error(
        "Couldn't delete service",
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  };

  const filteredServices = services.filter((service) => {
    const provider = service.user
      ? `${service.user.firstName} ${service.user.lastName}`
      : "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      service.title.toLowerCase().includes(searchText) ||
      service.description.toLowerCase().includes(searchText) ||
      provider.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 border-b border-[#ddd6c7] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
              Section C
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-[#181815] md:text-4xl">
              Campus Services
            </h1>

            <p className="mt-2 text-sm text-[#57544d]">
              Find useful services offered by students and
              providers around campus.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => {
              if (!isAuthenticated) {
                toast.warning("Sign in required", "Please log in to offer a service.", "svc-open-auth");
                return;
              }

              setShowForm(true);
            }}
          >
            <PlusIcon size={16} />
            <span>Offer a Service</span>
          </Button>
        </div>

        {showForm && (
          <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Offer a Service
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add the details of the service you provide.
                </p>
              </div>

              <Button
                variant="secondary"
                size="iconSm"
                aria-label="Close form"
                onClick={() => {
                  setShowForm(false);
                  removeImage();
                }}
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
                  Service Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Laptop Repair"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  {categories
                    .filter((item) => item !== "All")
                    .map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the service you provide..."
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="08012345678"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                  />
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
                    placeholder="e.g. UNIBEN Ugbowo"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price
                </label>

                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. From ₦5,000"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Service Image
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
                      alt="Selected service"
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

              <div className="flex justify-end gap-3 pt-3">
                <Button
                  variant="secondary"
                  size="md"
                  disabled={submitting}
                  onClick={() => {
                    setShowForm(false);
                    removeImage();
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={submitting}
                  loadingLabel="Creating..."
                >
                  <PlusIcon size={16} />
                  <span>Create Service</span>
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="relative mb-6 max-w-2xl">
          <label htmlFor="services-search" className="sr-only">
            Search services
          </label>
          <input
            id="services-search"
            type="text"
            placeholder="Search for a service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] py-3 pl-11 pr-4 text-sm text-[#181815] placeholder:text-[#7a756b] outline-none focus:border-[#1b4332]"
          />
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a756b]">
            <SearchIcon size={18} />
          </span>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((item) => (
            <Button
              key={item}
              variant={category === item ? "accent" : "secondary"}
              size="sm"
              onClick={() => setCategory(item)}
              className="whitespace-nowrap"
            >
              {item}
            </Button>
          ))}
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#181815]">
            Available Services
          </h2>

          <span className="font-mono text-xs text-[#7a756b]">
            {filteredServices.length} services
          </span>
        </div>

        {loading ? (
          <ListingGridSkeleton
            count={6}
            columns="grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          />
        ) : error ? (
          <ErrorState
            title="Could not load services"
            message={error}
            onRetry={() => fetchServices()}
          />
        ) : filteredServices.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => {
              const provider = service.user
                ? `${service.user.firstName} ${service.user.lastName}`
                : "Campus Provider";

              const isOwner =
                !!service.user && Number(user?.id) === Number(service.user.id);

              const isAdmin = user?.role === "admin";

              const canManage = isOwner || isAdmin;

              return (
                <article
                  key={service.id}
                  className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] transition-colors hover:border-[#1b4332]"
                >
                  <div className="relative h-56 w-full bg-[#ede8dc]">
                    <ListingImage
                      src={service.image}
                      alt={service.title}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="rounded-md bg-[#ede8dc] px-2.5 py-1 font-mono text-[11px] font-medium text-[#181815]">
                        {service.category}
                      </span>

                      <span className="font-mono text-sm font-semibold text-[#1b4332]">
                        {service.price}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#181815]">
                      {service.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#57544d]">
                      {service.description}
                    </p>

                    <div className="mt-5 border-t border-[#ede8dc] pt-4">
                      <p className="text-xs text-[#57544d]">
                        <span className="font-semibold text-[#181815]">
                          Provider:
                        </span>{" "}
                        {provider}
                      </p>

                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#57544d]">
                        <PinIcon size={14} className="shrink-0 text-[#7a756b]" />
                        {service.location}
                      </p>
                    </div>

                    <ButtonLink
                      href={`/services/${service.id}`}
                      variant="primary"
                      size="md"
                      fullWidth
                      className="mt-5"
                    >
                      View Service
                    </ButtonLink>

                    {canManage && (
                      <div className="mt-3">
                        <Button
                          variant="destructiveOutline"
                          size="md"
                          fullWidth
                          onClick={() => handleDelete(service.id)}
                        >
                          <TrashIcon size={15} />
                          <span>Delete</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No services found"
            description={
              category !== "All" || search
                ? "Try another search or category."
                : "No campus services have been posted yet."
            }
            actionLabel={
              category !== "All" || search ? "Reset filters" : undefined
            }
            onAction={
              category !== "All" || search
                ? () => {
                    setCategory("All");
                    setSearch("");
                  }
                : undefined
            }
          />
        )}
      </div>
    </main>
  );
};

export default ServicesPage;