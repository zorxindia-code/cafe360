import type { Metadata } from "next";
import NotFoundBody from "@/components/layout/NotFoundBody";

export const metadata: Metadata = { title: "Page not found" };
/** A page of the site that does not exist (an unknown Journal article): the site layout is already around it. */
export default function NotFound() {
  return <NotFoundBody />;
}
