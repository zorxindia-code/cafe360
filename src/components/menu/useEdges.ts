"use client";
import { useEffect, type RefObject } from "react";

/**
 * Marks a sideways scrolling row with data-more="start", "end" or "both" while there is more of it
 * out of view that way, so the styles can fade that edge (in either reading direction).
 */
export function useEdges(ref: RefObject<HTMLElement | null>, deps: readonly unknown[] = []) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mark = () => {
      const rtl = getComputedStyle(el).direction === "rtl";
      const max = el.scrollWidth - el.clientWidth;
      const from = Math.abs(el.scrollLeft); // RTL rows scroll to negative values
      const start = from > 2, end = from < max - 2;
      const more = start && end ? "both" : start ? "start" : end ? "end" : "";
      if (more) el.dataset.more = more; else delete el.dataset.more;
      el.dataset.dir = rtl ? "rtl" : "ltr";
    };
    mark();
    el.addEventListener("scroll", mark, { passive: true });
    const ro = new ResizeObserver(mark);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", mark); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what changes the row's content
  }, deps);
}
