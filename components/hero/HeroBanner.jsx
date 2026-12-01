import SiteHeader from "@/components/layouts/SiteHeader";
import HeroStats from "./HeroStats";
import HeroSlider from "./HeroSlider";

export default function HeroBanner({
  heroSurface = "bg-sage",
  statsSurface = "bg-pale",
  afterSlider = null,
}) {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <SiteHeader />
      <HeroSlider surface={heroSurface} />
      {afterSlider}
      <HeroStats surface={statsSurface} />
    </div>
  );
}
