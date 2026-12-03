import { useEffect, useState } from "react";
import { productImageSrc } from "../lib/productImages";
import { ProductArt } from "./ProductArt";

export function ProductPhoto({
  name,
  category,
  slug,
  imageUrl,
  size = "md",
  alt,
}: {
  name: string;
  category?: string;
  slug?: string;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
  alt?: string;
}) {
  const src = productImageSrc({ slug, imageUrl });
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) return <ProductArt category={category} name={name} size={size} />;

  return (
    <img
      className={`photo photo--${size}`}
      src={src}
      alt={alt ?? ""}
      loading={size === "sm" ? "lazy" : "eager"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
