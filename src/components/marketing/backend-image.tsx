"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { getBackendImageUrl } from "@/lib/krishihaat-api";

type BackendImageProps = {
  src?: string;
  alt: string;
  sizes: string;
};

export function BackendImage({ src, alt, sizes }: BackendImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageUrl = getBackendImageUrl(src);

  if (!imageUrl || failedUrl === imageUrl) {
    return (
      <div
        role="img"
        aria-label={`Image unavailable: ${alt}`}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#eae6d9] text-[#64745f]"
      >
        <ImageOff size={22} strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[10px] font-medium tracking-wide uppercase">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      onError={() => setFailedUrl(imageUrl)}
    />
  );
}
