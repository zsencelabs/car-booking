import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSwitchLink, BookingReturnNote } from "@/components/auth/auth-switch-link";
import { LoginForm } from "@/components/auth/login-form";
import { canAccess, safeReturnPath } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Log in" };

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      eyebrow="Welcome back"
      headline="Your next ride"
      accent="starts here."
      text="Verified drivers, approved vehicles, and no charge until your ride is complete."
      title="Log in"
      subtitle="Sign in to book rides, take jobs or manage your fleet."
    >
      <Suspense fallback={<div aria-hidden className="h-72" />}>
        <SignedInRedirect searchParams={searchParams} />
        <BookingReturnNote />
        <LoginForm />
        <p className="mt-7 text-center text-sm text-muted-foreground">New here? <AuthSwitchLink href="/register">Create an account</AuthSwitchLink></p>
      </Suspense>
    </AuthShell>
  );
}

/** Someone already signed in goes back to where they were heading, or their dashboard. */
async function SignedInRedirect({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const user = await getSessionUser();
  if (!user) return null;
  const { next } = await searchParams;
  const target = safeReturnPath(typeof next === "string" ? next : null);
  redirect(target && canAccess(user.role, target) ? target : user.path);
}
