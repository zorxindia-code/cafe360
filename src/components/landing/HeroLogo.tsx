import { logo } from "@/lib/brand";
import Zero from "@/components/layout/Zero";

/* eslint-disable @next/next/no-img-element -- exact brand file, no re-encoding */
const mark = <img src={logo.src} width={logo.width} height={logo.height} alt="" draggable={false} fetchPriority="high" />;

/**
 * Desktop shows the logo on one line. Below 1200px the same file is cropped
 * into two rows, CAFE over 360, so the letterforms are the official ones.
 */
export default function HeroLogo() {
  return (
    <div className="hero-logo">
      <h1 className="sr-only">CAFE360</h1>
      <div className="hero-logo-inner" aria-hidden>
        <div className="logo-line">{mark}<Zero /></div>
        <div className="logo-stack">
          <span className="logo-row logo-cafe">{mark}</span>
          <span className="logo-row logo-360">{mark}<Zero /></span>
        </div>
      </div>
    </div>
  );
}
