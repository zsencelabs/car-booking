import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { RegisterForm } from "@/components/auth/register-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <AuthShell
      eyebrow="Create an account"
      headline="One account."
      accent="Every ride."
      text="Book a ride, apply to drive, or put your fleet to work on the same platform."
      title="Create your account"
      subtitle="Choose how you'll use the platform."
    >
      <Suspense fallback={<div aria-hidden className="h-96" />}>
        <SignedInRedirect />
        <RegisterForm />
        <p className="mt-7 text-center text-sm text-muted-foreground">Already have an account? <AuthSwitchLink href="/login">Log in</AuthSwitchLink></p>
      </Suspense>
    </AuthShell>
  );
}
