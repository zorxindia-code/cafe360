import FoodCarousel from "./FoodCarousel";
import HeroDock from "./HeroDock";
import HeroLogo from "./HeroLogo";
import Navigation from "./Navigation";

export default function Hero() {
  return (
    <section className="hero" aria-label="CAFE360" aria-roledescription="carousel">
      <noscript><style>{`.plate{visibility:visible!important;display:none;transform:translate(-50%,-50%);left:50%!important;top:68%!important}.plate:first-child{display:block}`}</style></noscript>
      <div className="hero-grain" aria-hidden />
      <Navigation />
      <HeroLogo />
      <FoodCarousel />
      <HeroDock />
    </section>
  );
}
