"use client";
import { gsap } from "./gsap";

/**
 * The outlined title on the left of the top bar (BrandBar). Two lines take turns: the old name
 * slides out through the top of its window while the new one rises in from below (the other way
 * round when scrolling back up). A change that comes mid-slide takes over from there: nothing queues.
 */
let box: HTMLElement | null = null;
let lines: HTMLElement[] = [];
let front = 0; // the line showing the current name
let shown = "";
let wanted: string | null = null; // asked for before the bar was ready

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Long names shrink, whole, to the room they have: never wrapped, never under the logo. */
const fit = (el: HTMLElement) => {
  if (!box) return;
  el.style.removeProperty("--k");
  if (!el.textContent) return;
  const slack = parseFloat(getComputedStyle(box).getPropertyValue("--slack")) || 0;
  const room = box.clientWidth - 2 * slack;
  const w = el.getBoundingClientRect().width;
  if (room > 0 && w > room) el.style.setProperty("--k", (room / w).toFixed(4));
};

export function attachTitle(el: HTMLElement) {
  box = el;
  lines = [...el.querySelectorAll<HTMLElement>(".brand-title-text")];
  front = 0;
  shown = lines[0]?.textContent ?? ""; // the server may already have written the page's name
  gsap.set(lines[0], { visibility: shown ? "visible" : "hidden" });
  gsap.set(lines.slice(1), { visibility: "hidden" });
  // Capitals exactly as tall as the logo's: size and seat them by the font's own measurements
  const measure = () => {
    const first = lines[0];
    if (!box || !first) return;
    const cs = getComputedStyle(first);
    const font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
    document.fonts.load(font).catch(() => []).then(() => {
      const c = document.createElement("canvas").getContext("2d");
      if (!c || !box) return;
      c.font = font;
      const m = c.measureText("H");
      if (m.actualBoundingBoxAscent > 0 && m.fontBoundingBoxAscent > 0) {
        box.style.setProperty("--cap", (m.actualBoundingBoxAscent / 100).toFixed(4));
        box.style.setProperty("--asc", (m.fontBoundingBoxAscent / 100).toFixed(4));
        box.style.setProperty("--desc", (m.fontBoundingBoxDescent / 100).toFixed(4));
      }
      lines.forEach(fit);
    });
  };
  measure();
  document.fonts.addEventListener("loadingdone", measure);
  const ro = new ResizeObserver(() => lines.forEach(fit));
  ro.observe(el);
  if (wanted !== null) showTitle(wanted, 0);
  return () => {
    ro.disconnect();
    document.fonts.removeEventListener("loadingdone", measure);
    gsap.killTweensOf(lines);
    box = null;
    lines = [];
  };
}

/** dir: 1 moving down the page, -1 moving up, 0 to switch in place. "" shows nothing. */
export function showTitle(label: string, dir: number) {
  wanted = label;
  if (!box || lines.length < 2 || label === shown) return;
  shown = label;
  const leaving = lines[front];
  const coming = lines[1 - front];
  front = 1 - front;
  gsap.killTweensOf(lines);
  const h = box.clientHeight; // one window height: far enough to be fully out of sight
  const back = coming.textContent === label && coming.style.visibility === "visible"; // still on its way out
  if (!back) { coming.textContent = label; fit(coming); }
  if (!dir || still()) {
    gsap.set(coming, { y: 0, visibility: label ? "visible" : "hidden" });
    gsap.set(leaving, { y: 0, visibility: "hidden" });
    return;
  }
  const ease = "power3.out", duration = 0.34;
  if (!label) gsap.set(coming, { visibility: "hidden" });
  else if (back) gsap.to(coming, { y: 0, duration, ease });
  else gsap.fromTo(coming, { y: h * dir, visibility: "visible" }, { y: 0, duration, ease });
  gsap.to(leaving, { y: -h * dir, duration, ease, onComplete: () => { gsap.set(leaving, { y: 0, visibility: "hidden" }); } });
}
