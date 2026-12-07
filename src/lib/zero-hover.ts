/**
 * Opens a zero icon's photo window: hovering with a mouse or pen, or a tap on touch screens (the next
 * tap, on the icon or anywhere else, closes it). Sets "is-open" on the element; the CSS does the wipe.
 * canOpen lets a caller hold it shut (the homepage's WE ARE icon, while it changes value).
 */
export function zeroHover(el: HTMLElement, canOpen: () => boolean = () => true) {
  let touch = false, inside = false;
  const set = (on: boolean) => el.classList.toggle("is-open", on && canOpen());
  const enter = (e: PointerEvent) => { touch = e.pointerType === "touch"; if (!touch) { inside = true; set(true); } };
  const leave = (e: PointerEvent) => { if (e.pointerType !== "touch") { inside = false; set(false); } };
  const down = (e: PointerEvent) => { touch = e.pointerType === "touch"; if (!el.contains(e.target as Node)) set(false); };
  const tap = () => { if (touch) set(!el.classList.contains("is-open")); };
  // Decode the photos as soon as they arrive, so the first wipe has a picture from its first frame
  el.querySelectorAll<HTMLImageElement>(".zw-window img").forEach((img) => { img.decode().catch(() => {}); });
  el.addEventListener("pointerenter", enter);
  el.addEventListener("pointerleave", leave);
  el.addEventListener("click", tap);
  document.addEventListener("pointerdown", down, true);
  return {
    /** The icon changed what it shows: close, and open again at once if the pointer is still resting on it */
    reset() { el.classList.remove("is-open"); if (inside) set(true); },
    destroy() {
      el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", tap); document.removeEventListener("pointerdown", down, true);
      el.classList.remove("is-open");
    },
  };
}
