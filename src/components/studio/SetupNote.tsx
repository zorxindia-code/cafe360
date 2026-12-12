import { setupMissing } from "@/lib/journal/auth";

/** Shown instead of a screen while the database or accounts are not configured. */
export default function SetupNote() {
  return <main className="sd-main"><div className="sd-note">The studio is not set up: {setupMissing().join(", ")}. See docs/journal.md.</div></main>;
}
