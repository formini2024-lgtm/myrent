import { FleetSection } from "@/components/fleet-section";
import { HeroSection } from "@/components/hero-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <FleetSection />
      </main>
      <SiteFooter />
    </>
  );
}
