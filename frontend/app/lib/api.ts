export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

export const FALLBACK_IMAGE = "/placeholder.svg";

export function resolveImageUrl(image?: string | null): string {
  if (!image || typeof image !== "string") {
    return FALLBACK_IMAGE;
  }

  const trimmed = image.trim();
  if (!trimmed) {
    return FALLBACK_IMAGE;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `${API_URL}${trimmed}`;
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type MarketplaceListingDto = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  category: string;
  condition: string;
  location: string;
  image?: string | null;
  sellerId: number;
  sellerName: string;
  createdAt?: string;
};

export async function fetchApi<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 12000, signal, credentials, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort("timeout"), timeoutMs);

  const onExternalAbort = () => controller.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  try {
    const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const response = await fetch(url, {
      ...fetchOptions,
      credentials: credentials ?? "include",
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      const msg =
        payload && typeof payload.message === "string"
          ? payload.message
          : Array.isArray(payload?.message)
            ? payload.message.join(", ")
            : `Request failed with status ${response.status}`;
      throw new ApiError(msg, response.status);
    }

    return payload as T;
  } catch (err) {
    if (controller.signal.aborted && controller.signal.reason === "timeout") {
      throw new ApiError(
        "Request timed out. Please check your connection and try again.",
        408
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function getListings(signal?: AbortSignal) {
  return fetchApi<MarketplaceListingDto[]>("/marketplace", {
    cache: "no-store",
    signal,
  });
}
