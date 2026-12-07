import { logout } from "@/lib/auth/actions";

/** Who is onboarding, with the only way out of it: signing out. */
export function SignedInAs({ email }: { email: string }) {
  return (
    <form action={logout} className="mt-10 flex flex-wrap items-center justify-center gap-x-2 border-t pt-6 text-center text-sm text-muted-foreground">
      Signed in as <span className="font-medium text-foreground">{email}</span>
      <span aria-hidden>·</span>
      <button type="submit" className="font-medium text-brand-ink hover:underline">Sign out</button>
    </form>
  );
}
