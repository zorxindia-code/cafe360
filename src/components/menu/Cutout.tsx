import type { Product } from "@/data/products";
import { photoOf } from "@/data/menu";

/** A product photo. Cropped cups sit on the bottom edge of their tile; everything else floats. */
export default function Cutout({ product: p, sizes, eager, alt }: { product: Product; sizes: string; eager?: boolean; alt?: string }) {
  const photo = photoOf(p);
  if (!p.image || !photo) return <span className="cutout-none">Photo coming soon</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP cutouts
    <img
      className={`cutout${photo.rise ? " is-rise" : ""}${photo.h > photo.w * 1.5 ? " is-tall" : ""}`}
      src={p.image} srcSet={`${p.image.replace(".webp", "-440.webp")} ${photo.smallW}w, ${p.image} ${photo.w}w`}
      sizes={sizes} width={photo.w} height={photo.h} alt={alt ?? p.name} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false}
    />
  );
}
