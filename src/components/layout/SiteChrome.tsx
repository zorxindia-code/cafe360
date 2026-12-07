import Loader from "./Loader";
import SmoothScroll from "./SmoothScroll";
import BrandBar from "./BrandBar";
import Footer from "./Footer";

/** The public site around a page: loader, smooth scrolling, top bar and menu, footer. Not used by the studio. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Loader />
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <BrandBar />
      {children}
      <Footer />
    </>
  );
}
