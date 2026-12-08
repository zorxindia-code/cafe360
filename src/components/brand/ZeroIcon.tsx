"use client";
import { useEffect, useRef } from "react";
import { zeroHover } from "@/lib/zero-hover";

/* The CAFE360 value icons (work, pet, diet and community friendly) share one zero outline, 378 x 525 (community at 1000 x 1389). Hovered or
   tapped, the icon becomes a window: its photo rises inside the zero, over the symbol, and sinks back
   out. The zero's inside is a polygon traced from the artwork (.zw-window in site.css); zero-rim.png is
   the outline's inner edge, drawn over the photo so the black stroke keeps its own soft edge. */
export const ICON_W = 378, ICON_H = 525;
const ZERO_RIM = "/images/brand-values/zero-rim.png";

/** The photo layer of one icon. k marks it when several share one icon (the homepage's WE ARE). */
export function ZeroPhoto({ photo, k }: { photo: string; k?: number }) {
  return (
    <span className="zw-photo" data-k={k}>
      {/* eslint-disable-next-line @next/next/no-img-element -- fills the zero, cropped by object-fit */}
      <span className="zw-window"><img src={photo} alt="" loading="lazy" decoding="async" draggable={false} /></span>
      {/* eslint-disable-next-line @next/next/no-img-element -- traced from the artwork */}
      <img className="zw-rim" src={ZERO_RIM} width={ICON_W} height={ICON_H} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

/** One value icon with its own photo and its own hover or tap. Decorative: the words beside it say what it means. */
export default function ZeroIcon({ icon, photo, className = "" }: { icon: string; photo: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => zeroHover(ref.current!).destroy, []);
  return (
    <span ref={ref} className={`zw ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the supplied artwork, shown at its own pixels */}
      <img className="zw-icon" src={icon} width={ICON_W} height={ICON_H} alt="" loading="lazy" decoding="async" draggable={false} />
      <ZeroPhoto photo={photo} />
    </span>
  );
}
