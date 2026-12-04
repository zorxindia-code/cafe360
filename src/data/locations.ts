/**
 * Business details. The source project gives conflicting values, so nothing is public yet.
 * To publish a detail: set its status to "confirmed" and fill in `value`.
 * The unconfirmed candidates are listed in docs/business-details-to-confirm.md.
 */
import "server-only";
type Detail = { status: "pending" } | { status: "confirmed"; value: string };
export type Branch = { name: string; address: Detail; hours: Detail; phone: Detail; email: Detail; directionsUrl: Detail; mapEmbedUrl: Detail };

const pending: Detail = { status: "pending" };
export const branches: Branch[] = [
  { name: "CAFE360", address: pending, hours: pending, phone: pending, email: pending, directionsUrl: pending, mapEmbedUrl: pending },
];
export const socials: { label: string; url: Detail }[] = [{ label: "Instagram", url: pending }];
export const shown = (d: Detail) => (d.status === "confirmed" ? d.value : null);
