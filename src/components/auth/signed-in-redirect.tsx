import { redirect } from "next/navigation";
import { canAccess, safeReturnPath } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";

/**
 * On sign-in and sign-up pages: someone already signed in goes back to where
 * they were heading, or where they belong (their dashboard, or unfinished
 * onboarding). Render inside `<Suspense>`.
 */
export async function SignedInRedirect({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getSessionUser();
  if (!user) return null;
  const next = (await searchParams)?.next;
  const target = user.onboardingComplete ? safeReturnPath(typeof next === "string" ? next : null) : null;
  redirect(target && canAccess(user.role, target) ? target : user.path);
}
