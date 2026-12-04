import { logo } from "@/lib/brand";

export default function HeroLogo() {
  return (
    <div className="hero-logo">
      <h1 className="sr-only">CAFE360</h1>
      <div className="hero-logo-inner" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- exact brand file, no re-encoding */}
        <img src={logo.src} width={logo.width} height={logo.height} alt="" draggable={false} fetchPriority="high" />
      </div>
    </div>
  );
}
