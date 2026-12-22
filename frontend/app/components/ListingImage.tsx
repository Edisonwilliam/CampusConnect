"use client";

import Image from "next/image";
import { useState } from "react";
import { FALLBACK_IMAGE, resolveImageUrl } from "../lib/api";

type ListingImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export default function ListingImage({
  src,
  alt,
  className = "object-cover",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
}: ListingImageProps) {
  const resolved = resolveImageUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const imgSrc = failedSrc === resolved ? FALLBACK_IMAGE : resolved;
  const isFallback = imgSrc === FALLBACK_IMAGE;
  const loaded = isFallback || loadedSrc === imgSrc;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--bg-linen)]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[var(--bg-linen)] motion-reduce:animate-none"
        />
      )}
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isFallback || imgSrc.startsWith("http://localhost")}
        onLoad={() => setLoadedSrc(imgSrc)}
        onError={() => {
          if (resolved !== FALLBACK_IMAGE) {
            setFailedSrc(resolved);
          }
          setLoadedSrc(FALLBACK_IMAGE);
        }}
        className={`${className} transition-opacity duration-200 motion-reduce:transition-none ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
