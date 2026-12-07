import { LOADER_START as START, loaderScript } from "@/lib/loader-script";

const INK = "#E0E0E0"; // the plate while loading; pure white only during the intro's light sweep

/*
  The plate, as plain markup. It is driven by the inline script below (lib/loader-script.ts), not by
  React, so it draws and lifts on its own while the app's JavaScript is still on its way. React
  leaves its inside alone (it is not part of the tree React hydrates).
*/
const plate = `<div class="ld-veil"></div>
<svg viewBox="-261 -261 522 522" style="color:${INK}" aria-hidden="true">
<defs>
<mask id="ld-plate" maskUnits="userSpaceOnUse" x="-261" y="-261" width="522" height="522"><circle r="261" fill="#fff"/></mask>
<mask id="ld-left" maskUnits="userSpaceOnUse" x="-261" y="-261" width="522" height="522"><g transform="rotate(24)"><rect class="ld-wipe" x="-300" y="-420" width="1200" height="840" fill="#fff" filter="url(#ld-soft)"/></g></mask>
<filter id="ld-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>
<g mask="url(#ld-left)">
<circle class="ld-arc" r="216" fill="none" stroke="currentColor" stroke-width="90" pathLength="360" stroke-dasharray="${START} 360" transform="rotate(-90)"/>
<circle r="163.5" fill="none" stroke="#000" stroke-width="15"/>
<circle r="156" fill="currentColor"/>
<g mask="url(#ld-plate)"><g transform="rotate(24)"><rect class="ld-flare" x="-640" y="-420" width="120" height="840" fill="#fff" filter="url(#ld-soft)"/></g></g>
<text class="ld-num" text-anchor="middle" dominant-baseline="central">${START}</text>
</g>
<g mask="url(#ld-plate)"><g transform="rotate(24)"><rect class="ld-glint" x="-360" y="-420" width="120" height="840" fill="#fff" opacity="0" filter="url(#ld-soft)"/></g></g>
</svg>`;

/**
 * The standard loader: a small plate that draws itself with real progress, on full page loads.
 * On the first homepage entry (and a homepage refresh) it becomes the intro: the plate shines,
 * grows into the exact place and shape of the centre dish, turns into the real photo, and the
 * landing page opens out from it. Shown only while <html data-loading> is set (see layout.tsx).
 */
export default function Loader() {
  return (
    <>
      <div
        className="loader" data-lenis-prevent role="progressbar" aria-label="Loading CAFE360"
        aria-valuemin={0} aria-valuemax={360} aria-valuenow={START}
        suppressHydrationWarning dangerouslySetInnerHTML={{ __html: plate }}
      />
      <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
    </>
  );
}
