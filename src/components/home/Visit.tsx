import { branches, shown } from "@/data/locations";

/** Used on the home page and on /locations. Unconfirmed details never leave the server. */
export default function Visit({ as: H = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section className="visit wrap" aria-labelledby="visit-h">
      <H id="visit-h" className="display h-lg">FIND<br />CAFE360.</H>
      {branches.map((b) => {
        const rows = [["Address", shown(b.address)], ["Opening hours", shown(b.hours)], ["Phone", shown(b.phone)], ["Email", shown(b.email)]] as const;
        const go = shown(b.directionsUrl), map = shown(b.mapEmbedUrl);
        return (
          <div key={b.name} className="visit-card">
            <h3 className="display">{b.name}</h3>
            <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? "To be confirmed"}</dd></div>)}</dl>
            {go ? <a className="btn" href={go} rel="noopener">Get Directions</a> : <p className="visit-note">Visit details will appear here once confirmed.</p>}
            {map && <iframe title={`Map of ${b.name}`} src={map} loading="lazy" />}
          </div>
        );
      })}
    </section>
  );
}
