"use client";

import Image from "next/image";

const DIRECT = /^(blob:|data:)/i;
const SKIP_OPTIMIZER = /\.(svg|gif)(?:[?#]|$)/i;

export default function AdminThumb({
  src,
  alt = "",
  fit = "cover",
  preview = false,
  className = "",
}) {
  if (!src) return null;

  const path = src.split("?")[0];
  if (DIRECT.test(src) || SKIP_OPTIMIZER.test(path)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className || `h-full w-full object-${fit}`}
      />
    );
  }

  if (preview) {
    return (
      <Image
        src={src}
        alt={alt}
        width={960}
        height={640}
        quality={68}
        sizes="(max-width: 768px) 100vw, 640px"
        className={className || "max-h-52 w-full object-contain"}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="96px"
      quality={60}
      className={className || `object-${fit}`}
    />
  );
}
