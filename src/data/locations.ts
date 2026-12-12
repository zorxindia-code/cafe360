/**
 * Business details, as confirmed by CAFE360 on 4 December 2026.
 * A detail is shown only when its status is "confirmed"; `href` makes it a link.
 */
import "server-only";
type Detail = { status: "pending" } | { status: "confirmed"; value: string; href?: string };
export type Branch = { name: string; address: Detail; hours: Detail; phone: Detail; email: Detail; directionsUrl: Detail; mapEmbedUrl: Detail };

const pending: Detail = { status: "pending" };
// The café's pin on Google Maps (the listing the client supplied on 12 December 2026)
const pin = "25.1497789,55.2944217";
const listing = "https://www.google.com/maps/place/PRESS%E2%80%99D+Wellness+Caf%C3%A9/@25.1497789,55.2944217,1064m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3e5f69b12bacfaa1:0xf705edb34aadfb3c!8m2!3d25.1497789!4d55.2944217!16s%2Fg%2F11svlbgvyk";

export const branches: Branch[] = [
  {
    name: "CAFE360",
    address: { status: "confirmed", value: "47XV+XQ2, Muscat St\nPolo Residence, Meydan, Prime Fitness Gym building\nNad Al Sheba 1, Nad Al Sheba\nDubai, United Arab Emirates" },
    hours: { status: "confirmed", value: "7:00 AM to 11:00 PM" },
    phone: { status: "confirmed", value: "+971 55 683 8426", href: "tel:+971556838426" },
    email: { status: "confirmed", value: "Cafe360dxb@gmail.com", href: "mailto:Cafe360dxb@gmail.com" },
    directionsUrl: { status: "confirmed", value: listing },
    // The embed shows the pin alone, not the listing's name
    mapEmbedUrl: { status: "confirmed", value: `https://maps.google.com/maps?q=${pin}&z=16&output=embed` },
  },
];
export const socials: { label: string; url: Detail }[] = [{ label: "Instagram", url: pending }];
export const shown = (d: Detail) => (d.status === "confirmed" ? d.value : null);
export const linkOf = (d: Detail) => (d.status === "confirmed" ? d.href : undefined);
