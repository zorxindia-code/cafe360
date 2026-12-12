import { linkOf, shown } from "@/data/locations";
import { business } from "@/lib/seo/settings";

/** Used on the home page and on /visit-us. Unconfirmed details never leave the server. */
export default async function Visit({ as: H = "h2" }: { as?: "h1" | "h2" }) {
  const branches = [(await business()).branch];
  const Sub = H === "h1" ? "h2" : "h3"; // each branch one level under the section's heading
  return (
    <section className="visit wrap" aria-labelledby="visit-h">
      <H id="visit-h" className="display h-lg">FIND<br />CAFE360.</H>
      {branches.map((b) => {
        const rows = [["Address", b.address], ["Opening hours", b.hours], ["Phone", b.phone], ["Email", b.email]] as const;
        const go = shown(b.directionsUrl), map = shown(b.mapEmbedUrl);
        return (
          <div key={b.name} className="visit-card">
            <Sub className="display">{b.name}</Sub>
            <dl>
              {rows.map(([k, d]) => {
                const v = shown(d), href = linkOf(d);
                return <div key={k}><dt>{k}</dt><dd>{v === null ? "To be confirmed" : href ? <a href={href}>{v}</a> : v}</dd></div>;
              })}
            </dl>
            {go ? <a className="btn" href={go} target="_blank" rel="noopener">Get Directions</a> : <p className="visit-note">Visit details will appear here once confirmed.</p>}
            {map && <iframe title={`Map showing ${b.name}`} src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
          </div>
        );
      })}
    </section>
  );
}
