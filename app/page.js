import HeroBanner from "@/components/hero/HeroBanner";
import ContactSection from "@/components/contact/ContactSection";
import AboutSection from "@/components/homepage/AboutSection";
import ClientSection from "@/components/homepage/ClientSection";
import ExpertiseSection from "@/components/homepage/ExpertiseSection";
import FinalCta from "@/components/homepage/FinalCta";
import ProductSection from "@/components/homepage/ProductSection";
import DepartmentPreview from "@/components/homepage/DepartmentPreview";
import PortfolioPreview from "@/components/homepage/PortfolioPreview";
import BoardOfDirectors from "@/components/team/BoardOfDirectors";
import WhatWeDo from "@/components/homepage/WhatWeDo";
import WhyChooseUs from "@/components/homepage/WhyChooseUs";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";
import BeyondCode from "@/components/homepage/BeyondCode";
import BasisBadge from "@/components/layouts/BasisBadge";
import SectionShell from "@/components/layouts/SectionShell";
import { pageSurface } from "@/lib/surfaces";

export default function Home() {
  return (
    <main className="w-full max-w-full overflow-x-clip">
      <HeroBanner
        heroSurface={pageSurface(0)}
        statsSurface={pageSurface(2)}
        afterSlider={<ClientSection surface={pageSurface(1)} />}
      />
      <div className={`${pageSurface(2)} pb-8`}>
        <SectionShell className="flex justify-center">
          <BasisBadge />
        </SectionShell>
      </div>
      <AboutSection surface={pageSurface(3)} />
      <ExpertiseSection surface={pageSurface(4)} />
      <WhyChooseUs surface={pageSurface(5)} />
      <WhatWeDo surface={pageSurface(6)} />
      <ProductSection surface={pageSurface(7)} />
      <PortfolioPreview surface={pageSurface(8)} />
      <TestimonialsSection surface={pageSurface(9)} />
      <BeyondCode surface={pageSurface(10)} />
      <DepartmentPreview surface={pageSurface(11)} />
      <BoardOfDirectors surface={pageSurface(12)} />
      <FinalCta surface={pageSurface(13)} />
      <ContactSection surface={pageSurface(14)} />
    </main>
  );
}
