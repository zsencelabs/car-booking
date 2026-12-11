import type { Metadata } from "next";
import { HelpCenter } from "@/components/help/help-center";
import { HelpContact } from "@/components/help/help-contact";
import { MotionProvider } from "@/components/landing/motion-provider";

export const metadata: Metadata = {
  title: "Help center",
  description:
    "Answers for riders: booking an airport pickup, payments and refunds, finding your driver, receipts, your account and safety. Or talk to our support team.",
};

export default function Page() {
  return (
    <MotionProvider>
      <HelpCenter />
      <HelpContact />
    </MotionProvider>
  );
}
