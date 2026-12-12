import type { Check, Level } from "@/lib/seo/analyze";

const ORDER: Level[] = ["issue", "warn", "pass"];
const HEAD: Record<Level, string> = { issue: "Issues", warn: "Warnings", pass: "Passed" };

/** The live analysis, grouped as issues, warnings and passed checks. */
export default function SeoChecks({ checks }: { checks: Check[] }) {
  return (
    <div className="sd-checks" aria-live="polite">
      {ORDER.map((lvl) => {
        const list = checks.filter((c) => c.level === lvl);
        if (!list.length) return null;
        return (
          <details key={lvl} open={lvl !== "pass"} className={`sd-checks-${lvl}`}>
            <summary>{HEAD[lvl]} <span>{list.length}</span></summary>
            <ul>{list.map((c) => <li key={c.id}><span className="sd-check-group">{c.group}</span>{c.message}</li>)}</ul>
          </details>
        );
      })}
    </div>
  );
}
