import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser, setupMissing } from "@/lib/journal/auth";
import LoginForm from "@/components/studio/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page() {
  if (await currentUser()) redirect("/studio");
  const missing = setupMissing();
  return (
    <main className="sd-main sd-login">
      <h1>Sign in</h1>
      <p className="sd-muted">Write, preview and publish CAFE360 Journal articles.</p>
      {missing.length > 0 && (
        <div className="sd-note" role="status">
          <strong>Setup needed.</strong> These settings are missing on this server: {missing.join(", ")}. See docs/journal.md.
        </div>
      )}
      <LoginForm />
    </main>
  );
}
