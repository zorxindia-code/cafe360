/** The message a form came back with (?ok= or ?err=). */
export default function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const err = typeof sp.err === "string" ? sp.err : null;
  if (err) return <p className="cr-msg cr-msg-err" role="alert">{err}</p>;
  if (ok) return <p className="cr-msg cr-msg-ok" role="status">{ok}</p>;
  return null;
}
