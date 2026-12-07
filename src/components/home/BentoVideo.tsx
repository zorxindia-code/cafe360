"use client";
import { useEffect, useRef } from "react";

/**
 * The cafe film (13.5 s, cut from the supplied footage without its branded shots): muted, inline, no
 * controls, played from start to end and then looped by the browser. It plays only while it is on screen (and is only
 * fetched once it comes near), and stays still for visitors who ask for reduced motion.
 */
export default function BentoVideo({ label, className = "b-photo" }: { label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Fetched a little before it is reached; played only while some of it is actually on screen.
    // play() resumes where it stopped, so scrolling never restarts the loop.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect(); v.preload = "auto"; v.load();
    }, { rootMargin: "200px 0px" });
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !still.matches) v.play().catch(() => {});
      else v.pause();
    });
    near.observe(v); seen.observe(v);
    return () => { near.disconnect(); seen.disconnect(); };
  }, []);
  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" disablePictureInPicture disableRemotePlayback aria-label={label}>
      <source src="/videos/culture-cafe.webm" type="video/webm" />
      <source src="/videos/culture-cafe.mp4" type="video/mp4" />
    </video>
  );
}
