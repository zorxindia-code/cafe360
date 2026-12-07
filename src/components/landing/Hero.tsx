import { heroProducts } from "@/data/hero-products";
import { byId } from "@/data/menu";
import FoodCarousel from "./FoodCarousel";
import HeroDock from "./HeroDock";
import HeroLogo from "./HeroLogo";
import Navigation from "./Navigation";

export default function Hero() {
  return (
    <section className="hero" aria-label="CAFE360" aria-roledescription="carousel">
      <div className="hero-grain" aria-hidden />
      <Navigation />
      <HeroLogo />
      <FoodCarousel names={heroProducts.map((p) => byId(p.id).name)} />
      <HeroDock />
    </section>
  );
}
