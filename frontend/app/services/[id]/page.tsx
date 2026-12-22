"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../components/AuthProvider";
import { useToast } from "../../components/ToastProvider";
import { useConfirm } from "../../components/ConfirmModal";
import { Button, ButtonLink, buttonClasses } from "../../components/Button";
import ListingImage from "../../components/ListingImage";
import { DetailSkeleton, ErrorState } from "../../components/StateViews";
import { fetchApi } from "../../lib/api";
import { ArrowLeftIcon, PhoneIcon, TrashIcon } from "../../components/Icons";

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

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const { confirm } = useConfirm();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchService = useCallback(async (signal?: AbortSignal) => {
    if (!params.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<Service | Service[]>(
        `/services/${params.id}`,
        { cache: "no-store", signal }
      );

      const serviceData = Array.isArray(data) ? data[0] : data;
      setService(serviceData || null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (signal?.aborted) return;

      console.error("Error fetching service:", err);
      const msg = err instanceof Error ? err.message : "Failed to load service";
      if (!msg.toLowerCase().includes("not found")) {
        setError(msg);
      }
      setService(null);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [params.id]);

  useEffect(() => {
    if (!params.id) return;
    const controller = new AbortController();
    fetchApi<Service | Service[]>(`/services/${params.id}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        const serviceData = Array.isArray(data) ? data[0] : data;
        setService(serviceData || null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Error fetching service:", err);
        const msg =
          err instanceof Error ? err.message : "Failed to load service";
        if (!msg.toLowerCase().includes("not found")) {
          setError(msg);
        }
        setService(null);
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

  const handleDelete = async () => {
    if (!isAuthenticated || !service) {
      toast.warning("Sign in required", "Please log in first.", "svc-det-auth");
      return;
    }

    const confirmed = await confirm({
      title: "Delete this service?",
      description: `Permanently delete "${service.title}" from Campus Services?`,
      confirmLabel: "Delete Service",
      cancelLabel: "Keep Service",
      tone: "destructive",
    });

    if (!confirmed) return;

    try {
      setDeleting(true);

      await fetchApi(`/services/${service.id}`, {
        method: "DELETE",
      });

      toast.success("Service deleted", service.title);

      router.push("/services");
    } catch (error) {
      console.error("Error deleting service:", error);

      toast.error(
        "Couldn't delete service",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <DetailSkeleton />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <ErrorState
            title="Could not load service"
            message={error}
            onRetry={() => fetchService()}
          />
        </div>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/services"
            className="mb-8 inline-flex items-center text-sm font-medium text-gray-600 hover:text-black"
          >
            ← Back to Services
          </Link>

          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-gray-900">
              Service not found
            </h1>

            <p className="mt-2 text-gray-500">
              The service you are looking for does not exist.
            </p>

            <ButtonLink href="/services" variant="primary" size="md" className="mt-6">
              Browse Services
            </ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  const provider = service.user
    ? `${service.user.firstName} ${service.user.lastName}`
    : "Campus Provider";

  const isOwner =
    !!service.user && Number(user?.id) === Number(service.user.id);

  const isAdmin = user?.role === "admin";

  const canManage = isOwner || isAdmin;

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/services"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-[#57544d] hover:text-[#1b4332]"
        >
          <ArrowLeftIcon size={16} /> Back to Services
        </Link>

        <div className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9]">
          <div className="relative h-72 border-b border-[#ede8dc] bg-[#ede8dc] sm:h-96">
            <ListingImage
              src={service.image}
              alt={service.title}
              sizes="(max-width: 768px) 100vw, 896px"
              priority
            />
          </div>

          <div className="border-b border-[#ede8dc] p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md bg-[#ede8dc] px-3 py-1 font-mono text-xs font-medium text-[#181815]">
                {service.category}
              </span>

              <span className="font-mono text-lg font-semibold text-[#1b4332]">
                {service.price}
              </span>
            </div>

            <h1 className="font-display text-3xl font-semibold text-[#181815] sm:text-4xl">
              {service.title}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#57544d]">
              {service.description}
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-sm text-gray-500">
                Provider
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {provider}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Location
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {service.location}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Category
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {service.category}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Starting Price
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {service.price}
              </p>
            </div>
          </div>

          {canManage && (
            <div className="border-t border-[var(--border-rule)] p-6 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="destructive"
                  size="md"
                  loading={deleting}
                  loadingLabel="Deleting..."
                  onClick={handleDelete}
                >
                  <TrashIcon size={16} />
                  <span>Delete Service</span>
                </Button>
              </div>
            </div>
          )}

          <div className="border-t border-[var(--border-rule)] bg-[var(--bg-paper)] p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              Interested in this service?
            </h2>

            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Contact the provider to ask questions or make a
              booking.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={`tel:${service.phone}`}
                className={buttonClasses({ variant: "primary", size: "lg" })}
              >
                <PhoneIcon size={16} />
                <span>Contact Provider</span>
              </a>

              <ButtonLink href="/services" variant="secondary" size="lg">
                Browse More Services
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}