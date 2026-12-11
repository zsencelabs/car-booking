import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY, PRIVACY_UPDATED } from "@/lib/legal/privacy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal information Rezerve collects, how it's used and shared, and the choices you have.",
};

export default function Page() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="What we collect when you ride, drive or run a fleet with Rezerve, why we need it, who we share it with, and how to see, correct or delete it."
      updated={PRIVACY_UPDATED}
      sections={PRIVACY}
      related={{ href: "/terms", label: "Read our Terms & conditions" }}
    />
  );
}
