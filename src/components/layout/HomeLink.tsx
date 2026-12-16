"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setMenu } from "@/lib/menu";
import { scrollToY } from "./SmoothScroll";

/**
 * A CAFE360 wordmark that leads to the landing section. From another page it is an ordinary
 * client navigation to "/" (no loader: that only runs on full page loads), which opens at the top.
 * On the home page itself it closes the menu and glides back up instead of reloading anything.
 */
export default function HomeLink({ children, ...props }: Omit<React.ComponentProps<typeof Link>, "href">) {
  const home = usePathname() === "/";
  return (
    <Link
      {...props}
      href="/"
      scroll
      onClick={(e) => {
        props.onClick?.(e);
        setMenu(false);
        if (!home || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        // After the menu has let go of the page (it holds the smooth scroller while open)
        requestAnimationFrame(() => scrollToY(0));
      }}
    >
      {children}
    </Link>
  );
}
