import type { Metadata } from "next";
import { ContactHero, ContactMain, ContactPartners } from "@/components/contact/contact-page";
import { MotionProvider } from "@/components/landing/motion-provider";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Rezerve support by email or phone about a ride, a payment, your account, driving or your fleet.",
};

export default function Page() {
  return (
    <MotionProvider>
      <ContactHero />
      <ContactMain />
      <ContactPartners />
    </MotionProvider>
  );
}
