import SiteHeader from "@/components/layouts/SiteHeader";
import PageHero from "@/components/layouts/PageHero";
import BoardOfDirectors from "@/components/team/BoardOfDirectors";
import HeroStats from "@/components/hero/HeroStats";
import FinalCta from "@/components/homepage/FinalCta";
import { pageSurface, pageSurfaceToken } from "@/lib/surfaces";

export const metadata = {
  title: "Our Team — Orbeetal",
};

export default function TeamPage() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Leadership"
        title="Meet the"
        highlight="Directors"
        subtitle="Visionary leaders driving Orbeetal's mission to engineer competitive advantages for businesses worldwide."
        crumb="Team"
        surface={pageSurface(0)}
        waveFill={pageSurfaceToken(1)}
      />
      <BoardOfDirectors showHeading={false} surface={pageSurface(1)} />
      <HeroStats surface={pageSurface(2)} />
      <FinalCta surface={pageSurface(3)} />
    </main>
  );
}
