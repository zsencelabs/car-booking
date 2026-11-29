import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { api, ApiError } from "@/lib/api/server";
import type { Vehicle } from "@/lib/api/types";
import { notFound } from "next/navigation";

/** Page frame for provider pages outside the dashboard tabs: logo, a back link, then the content. */
export function ProviderSubpage({ back, children }: { back?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/30">
      <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:px-6">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8">
        {back && (
          <Link href={back.href} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> {back.label}
          </Link>
        )}
        {children}
      </main>
    </div>
  );
}

/** One of the signed-in provider's vehicles, or a 404 page. */
export async function loadOwnVehicle(id: string) {
  try {
    return await api<Vehicle>(`/providers/me/vehicles/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
}
