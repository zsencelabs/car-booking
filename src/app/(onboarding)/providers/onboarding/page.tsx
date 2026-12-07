import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ProviderWizard } from "@/components/onboarding/provider-wizard";
import { SignedInAs } from "@/components/onboarding/signed-in-as";
import { api } from "@/lib/api/server";
import type { Provider } from "@/lib/api/types";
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
  const provider = await api<Provider>("/providers/me");
  return (
    <>
      <ProviderWizard provider={provider} />
      <SignedInAs email={user.email} />
    </>
  );
}
