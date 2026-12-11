import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";
import { AboutCta, Coverage, JoinUs, Mission, Model, Principles } from "@/components/about/about-sections";
import { MotionProvider } from "@/components/landing/motion-provider";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Rezerve connects travellers landing in Southern California with verified drivers, car owners, fleet companies and our own fleet, with upfront prices on every ride.",
};

export default function Page() {
  return (
    <MotionProvider>
      <AboutHero />
      <Mission />
      <Model />
      <Principles />
      <Coverage />
      <JoinUs />
      <AboutCta />
    </MotionProvider>
  );
}
