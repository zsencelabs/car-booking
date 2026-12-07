import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountForm } from "@/components/auth/account-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";

export const metadata: Metadata = { title: "Register your fleet" };

export default function Page() {
  return (
    <AuthShell
      variant="fleet"
      eyebrow="Register your fleet"
      headline="Put your fleet"
      accent="on the road."
      text="List your vehicles, invite drivers and manage revenue. Your company is verified before any vehicle can receive bookings."
      title="Create your fleet account"
      subtitle="Next, you'll add your company's details, business registration, EIN letter and commercial insurance, plus your ID and a selfie."
    >
      <Suspense fallback={<div aria-hidden className="h-96" />}>
        <SignedInRedirect />
        <AccountForm role="PROVIDER" />
        <p className="mt-7 text-center text-sm text-muted-foreground">Already applied? <AuthSwitchLink href="/login">Log in to continue</AuthSwitchLink></p>
      </Suspense>
    </AuthShell>
  );
}
