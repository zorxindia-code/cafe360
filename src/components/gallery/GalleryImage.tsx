import { gallerySrc, type GalleryItem } from "@/data/gallery";

export default function GalleryImage({ item: g, sizes, className, eager }: { item: GalleryItem; sizes: string; className?: string; eager?: boolean }) {
  const full = gallerySrc(g);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP
    <img
      className={className} src={full} srcSet={g.w > g.smallW ? `${full.replace(".webp", "-640.webp")} ${g.smallW}w, ${full} ${g.w}w` : undefined}
      sizes={sizes} width={g.w} height={g.h} alt={g.alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false}
    />
  );
}
