/**
 * Business details, as confirmed by CAFE360 on 4 December 2026.
 * A detail is shown only when its status is "confirmed"; `href` makes it a link.
 */
import "server-only";
type Detail = { status: "pending" } | { status: "confirmed"; value: string; href?: string };
export type Branch = { name: string; address: Detail; hours: Detail; phone: Detail; email: Detail; directionsUrl: Detail; mapEmbedUrl: Detail };

const pending: Detail = { status: "pending" };
const place = encodeURIComponent("47XV+XQ2, Muscat St, Nad Al Sheba 1, Dubai, United Arab Emirates");

export const branches: Branch[] = [
  {
    name: "CAFE360",
    address: { status: "confirmed", value: "47XV+XQ2, Muscat St\nNad Al Sheba 1, Nad Al Sheba\nDubai, United Arab Emirates" },
    hours: { status: "confirmed", value: "7:00 AM to 11:00 PM" },
    phone: { status: "confirmed", value: "+971 55 683 8426", href: "tel:+971556838426" },
    email: { status: "confirmed", value: "Cafe360dxb@gmail.com", href: "mailto:Cafe360dxb@gmail.com" },
    directionsUrl: { status: "confirmed", value: `https://www.google.com/maps/search/?api=1&query=${place}` },
    mapEmbedUrl: { status: "confirmed", value: `https://maps.google.com/maps?q=${place}&z=16&output=embed` },
  },
];
export const socials: { label: string; url: Detail }[] = [{ label: "Instagram", url: pending }];
export const shown = (d: Detail) => (d.status === "confirmed" ? d.value : null);
export const linkOf = (d: Detail) => (d.status === "confirmed" ? d.href : undefined);
