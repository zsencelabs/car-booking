import type { Metadata } from "next";
import { MotionProvider } from "@/components/landing/motion-provider";
import { SafetyCta } from "@/components/safety/safety-cta";
import { SafetyHero } from "@/components/safety/safety-hero";
import { ExpiryWatch, RideProtections, RideSmart, SafetyHelp, VerificationColumns } from "@/components/safety/safety-sections";

export const metadata: Metadata = {
  title: "Safety",
  description:
    "How Rezerve keeps rides safe: every driver, vehicle and fleet is reviewed before its first ride, expiring documents take them off the road, and you see who's coming before pickup.",
};

export default function Page() {
  return (
    <MotionProvider>
      <SafetyHero />
      <VerificationColumns />
      <ExpiryWatch />
      <RideProtections />
      <RideSmart />
      <SafetyHelp />
      <SafetyCta />
    </MotionProvider>
  );
}
