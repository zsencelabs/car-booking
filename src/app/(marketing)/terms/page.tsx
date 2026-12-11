import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { TERMS, TERMS_UPDATED } from "@/lib/legal/terms";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description: "The terms for booking and riding with Rezerve: accounts, prices and payment, cancellations and refunds, tips and conduct.",
};

export default function Page() {
  return (
    <LegalPage
      title="Terms & conditions"
      intro="The rules for using Rezerve, in plain language: how booking and payment work, when you get a refund, and what we expect from everyone on a ride."
      updated={TERMS_UPDATED}
      sections={TERMS}
      related={{ href: "/privacy", label: "Read our Privacy policy" }}
    />
  );
}
