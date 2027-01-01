import Link from "next/link";

export default function NotFound() {
  return (
    <main className="cr-center">
      <h1>Not found</h1>
      <p className="cr-muted">This record does not exist. <Link href="/crms">Staff portal</Link></p>
    </main>
  );
}
