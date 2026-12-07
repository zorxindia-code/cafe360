import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return <main id="main" className="page wrap"><h1 className="display h-xl">NOT ON THE MENU.</h1><p className="lead">This page does not exist.</p><Link className="btn" href="/">Back home</Link></main>;
}
