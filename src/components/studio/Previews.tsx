// How a page may look in Google results and when shared. An approximation for writing: the search
// engine or the app decides the final layout.

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function SearchPreview({ url, title, description }: { url: string; title: string; description: string }) {
  const host = url.replace(/^https?:\/\//, "").split("/")[0];
  const crumbs = url.replace(/^https?:\/\/[^/]+/, "").split("/").filter(Boolean);
  return (
    <div className="sd-serp" aria-label="Search result preview">
      <span className="sd-serp-site"><span className="sd-serp-fav" aria-hidden="true">C</span><span><strong>CAFE360</strong><br /><span className="sd-serp-url">{host}{crumbs.length ? ` › ${crumbs.join(" › ")}` : ""}</span></span></span>
      <span className="sd-serp-title">{cut(title || "Title", 62)}</span>
      <span className="sd-serp-desc">{cut(description || "The description appears here.", 160)}</span>
    </div>
  );
}

export function SocialPreview({ host, title, description, image }: { host: string; title: string; description: string; image: string }) {
  return (
    <div className="sd-social" aria-label="Social sharing preview">
      {/* eslint-disable-next-line @next/next/no-img-element -- preview of the chosen image */}
      {image ? <img src={image} alt="" /> : <div className="sd-social-empty">No image: add a cover or a social image</div>}
      <div className="sd-social-text">
        <span className="sd-social-host">{host.toUpperCase()}</span>
        <strong>{cut(title || "Title", 70)}</strong>
        <span>{cut(description || "", 120)}</span>
      </div>
    </div>
  );
}

/** A character count with the recommended range. */
export function Count({ n, min, max }: { n: number; min: number; max: number }) {
  const state = n === 0 ? "" : n < min ? "short" : n > max ? "long" : "good";
  return <small className={`sd-count sd-count-${state || "none"}`}>{n} characters · aim for {min}–{max}{state === "good" ? " ✓" : state === "short" ? " · short" : state === "long" ? " · may be cut off" : ""}</small>;
}
