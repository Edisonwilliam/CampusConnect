"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "../../components/AuthProvider";
import { useToast } from "../../components/ToastProvider";
import { useConfirm } from "../../components/ConfirmModal";
import { Button } from "../../components/Button";
import ListingImage from "../../components/ListingImage";
import { DetailSkeleton, ErrorState } from "../../components/StateViews";
import { fetchApi } from "../../lib/api";
import { formatNaira } from "../../lib/format";
import {
  ArrowLeftIcon,
  CloseIcon,
  PencilIcon,
  PinIcon,
  TrashIcon,
} from "../../components/Icons";

interface AccommodationDto {
  id: number;
  title: string;
  description: string;
  price: number | string;
  type: string;
  location: string;
  image?: string;
  contact: string;
  ownerId: number;
  ownerName: string;
  createdAt?: string;
}

interface Accommodation extends AccommodationDto {
  price: number;
}

export default function AccommodationDetails() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const { confirm } = useConfirm();
  const [deleting, setDeleting] = useState(false);

  const [accommodation, setAccommodation] =
    useState<Accommodation | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showEdit, setShowEdit] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    type: "",
    location: "",
    contact: "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const accommodationId = params?.id;

  const fetchAccommodation = useCallback(async () => {
    if (!accommodationId) return;
    try {
      setLoading(true);
      setError("");

      const data = await fetchApi<AccommodationDto>(
        `/accommodation/${accommodationId}`,
        { cache: "no-store" }
      );

      const formattedAccommodation: Accommodation = {
        ...data,
        price: Number(data.price),
        image: data.image,
      };

      setAccommodation(formattedAccommodation);

      setFormData({
        title: data.title || "",
        description: data.description || "",
        price: data.price?.toString() || "",
        type: data.type || "",
        location: data.location || "",
        contact: data.contact || "",
      });
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to load accommodation"
      );
    } finally {
      setLoading(false);
    }
  }, [accommodationId]);

  useEffect(() => {
    if (!accommodationId) return;
    const controller = new AbortController();
    fetchApi<AccommodationDto>(`/accommodation/${accommodationId}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        setAccommodation({
          ...data,
          price: Number(data.price),
          image: data.image,
        });
        setFormData({
          title: data.title || "",
          description: data.description || "",
          price: data.price?.toString() || "",
          type: data.type || "",
          location: data.location || "",
          contact: data.contact || "",
        });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Failed to load accommodation"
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
  }, [accommodationId]);

  const canManageAccommodation =
    user &&
    accommodation &&
    (user.role === "admin" ||
      Number(user.id) === Number(accommodation.ownerId));

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.warning("Invalid file", "Please select an image file.", "acc-det-img-type");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.warning("File too large", "Image must be less than 5MB.", "acc-det-img-size");
      e.target.value = "";
      return;
    }

    setImageFile(file);
  };

  const handleUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!accommodation) return;

    if (!user) {
      toast.warning("Sign in required", "Please log in first.", "acc-det-auth");
      return;
    }

    try {
      setUpdating(true);

      const form = new FormData();

      form.append("title", formData.title);
      form.append("description", formData.description);
      form.append("price", formData.price);
      form.append("type", formData.type);
      form.append("location", formData.location);
      form.append("contact", formData.contact);

      if (imageFile) {
        form.append("image", imageFile);
      }

      const result = await fetchApi<AccommodationDto>(
        `/accommodation/${accommodation.id}`,
        {
          method: "PATCH",
          body: form,
        }
      );

      const updatedAccommodation: Accommodation = {
        ...result,
        price: Number(result.price),
        image: result.image,
      };

      setAccommodation(updatedAccommodation);

      setFormData({
        title: result.title || "",
        description: result.description || "",
        price: result.price?.toString() || "",
        type: result.type || "",
        location: result.location || "",
        contact: result.contact || "",
      });

      setImageFile(null);
      setShowEdit(false);

      toast.success("Accommodation updated", updatedAccommodation.title);
    } catch (err) {
      console.error(err);

      toast.error(
        "Couldn't update accommodation",
        err instanceof Error ? err.message : "Failed to update accommodation."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!accommodation) return;

    const confirmed = await confirm({
      title: "Delete this accommodation?",
      description: `Permanently delete "${accommodation.title}" from CampusConnect?`,
      confirmLabel: "Delete Listing",
      cancelLabel: "Keep Listing",
      tone: "destructive",
    });

    if (!confirmed) return;

    if (!user) {
      toast.warning("Sign in required", "Please log in first.", "acc-del-auth");
      return;
    }

    setDeleting(true);
    try {
      await fetchApi(`/accommodation/${accommodation.id}`, {
        method: "DELETE",
      });

      toast.success("Accommodation deleted", accommodation.title);

      router.push("/accommodation");
    } catch (err) {
      console.error(err);

      toast.error(
        "Couldn't delete accommodation",
        err instanceof Error ? err.message : "Failed to delete accommodation."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="mx-auto max-w-5xl">
          <DetailSkeleton />
        </div>
      </main>
    );
  }

  if (error || !accommodation) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <ErrorState
            title="Could not load accommodation"
            message={error || "Accommodation not found."}
            onRetry={fetchAccommodation}
          />
          <div className="mt-4 text-center">
            <Button
              variant="secondary"
              size="md"
              onClick={() => router.push("/accommodation")}
            >
              Back to Accommodation
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--bg-paper)] px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/accommodation")}
          className="mb-6 !px-2"
        >
          <ArrowLeftIcon size={16} />
          <span>Back to Accommodation</span>
        </Button>

        <div className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9]">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="relative h-[350px] bg-[#ede8dc] md:h-[500px]">
              <ListingImage
                src={accommodation.image}
                alt={accommodation.title}
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>

            <div className="p-6 md:p-8">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-md bg-[#ede8dc] px-2.5 py-1 font-mono text-xs font-medium text-[#181815]">
                    {accommodation.type}
                  </span>
                  <h1 className="font-display mt-3 text-2xl font-semibold text-[#181815] md:text-3xl">
                    {accommodation.title}
                  </h1>
                </div>
              </div>

              <p className="mb-6 font-mono text-2xl font-semibold text-[#1b4332]">
                {formatNaira(accommodation.price)}
                <span className="font-sans text-xs font-normal text-[#7a756b]">
                  {" "}
                  / year
                </span>
              </p>

              <div className="space-y-4 border-t border-[#ede8dc] pt-5 text-sm text-[#57544d]">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#7a756b]">
                    Location
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 font-medium text-[#181815]">
                    <PinIcon size={15} className="text-[#7a756b]" />
                    {accommodation.location}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Description
                  </p>

                  <p className="whitespace-pre-wrap">
                    {accommodation.description ||
                      "No description provided."}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Contact
                  </p>

                  <p>{accommodation.contact}</p>
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    Listed by
                  </p>

                  <p>{accommodation.ownerName}</p>
                </div>
              </div>

              {canManageAccommodation && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setShowEdit(true)}
                  >
                    <PencilIcon size={15} />
                    <span>Edit</span>
                  </Button>

                  <Button
                    variant="destructive"
                    size="md"
                    loading={deleting}
                    loadingLabel="Deleting..."
                    onClick={handleDelete}
                  >
                    <TrashIcon size={15} />
                    <span>Delete</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                Edit Accommodation
              </h2>

              <Button
                variant="secondary"
                size="iconSm"
                aria-label="Close modal"
                onClick={() => setShowEdit(false)}
              >
                <CloseIcon size={16} />
              </Button>
            </div>

            <form
              onSubmit={handleUpdate}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={5}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Type
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="">
                    Select type
                  </option>
                  <option value="Apartment">
                    Apartment
                  </option>
                  <option value="Self Contain">
                    Self Contain
                  </option>
                  <option value="Room">
                    Room
                  </option>
                  <option value="Flat">
                    Flat
                  </option>
                  <option value="Hostel">
                    Hostel
                  </option>
                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Contact
                </label>

                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Replace Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Maximum file size: 5MB
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setShowEdit(false)}
                  disabled={updating}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={updating}
                  loadingLabel="Updating..."
                >
                  Update Accommodation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}