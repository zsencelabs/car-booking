import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ProviderWizard } from "@/components/onboarding/provider-wizard";
import { SignedInAs } from "@/components/onboarding/signed-in-as";
import { api } from "@/lib/api/server";
import type { OnboardingDocument, Provider } from "@/lib/api/types";
import { requireOnboarding } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Finish your fleet application" };

export default function Page() {
  return (
    <AuthShell
      variant="fleet"
      wide
      eyebrow="Register your fleet"
      headline="Almost there."
      accent="Tell us about your company."
      text="Your company is verified before any vehicle can receive bookings."
    >
      <Suspense fallback={<div aria-hidden className="h-[32rem]" />}>
        <Onboarding />
      </Suspense>
    </AuthShell>
  );
}

async function Onboarding() {
  const user = await requireOnboarding("provider");
  const [provider, documents] = await Promise.all([
    api<Provider>("/providers/me"),
    api<OnboardingDocument[]>("/providers/me/documents"),
  ]);
  return (
    <>
      <ProviderWizard provider={provider} documents={documents} />
      <SignedInAs email={user.email} />
    </>
  );
}
