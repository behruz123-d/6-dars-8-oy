"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cx } from "@/lib/utils";

export default function ProductImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className={cx("flex items-center justify-center bg-slate-100 text-slate-300", className)}>
        <ImageOff className="h-1/3 w-1/3 max-h-10 max-w-10" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cx("bg-white object-contain", className)}
    />
  );
}
