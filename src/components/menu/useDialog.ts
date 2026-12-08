"use client";
import { useEffect, useRef } from "react";
import { holdScroll } from "@/components/layout/SmoothScroll";

/**
 * A native modal <dialog>, opened and closed by React state. The browser traps the focus, closes it
 * with Escape and gives the focus back afterwards; the page underneath holds still while it is open.
 */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      holdScroll(true);
      document.documentElement.setAttribute("data-dialog", "");
    }
    if (!open && d.open) d.close();
    const closed = () => {
      if (!document.querySelector("dialog[open]")) {
        holdScroll(false);
        document.documentElement.removeAttribute("data-dialog");
      }
      close.current();
    };
    d.addEventListener("close", closed);
    return () => d.removeEventListener("close", closed);
  }, [open]);
  // Unmounted while open (another page): let the page move again
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (!d?.open) return;
      d.close();
      holdScroll(false);
      document.documentElement.removeAttribute("data-dialog");
    };
  }, []);
  return ref;
}
