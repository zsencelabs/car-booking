import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { VehicleForm } from "@/components/dashboard/panel-forms";
import { loadOwnVehicle, ProviderSubpage } from "@/components/dashboard/provider-subpage";
import { api } from "@/lib/api/server";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Edit vehicle", robots: { index: false } };

type Category = { id: string; name: string; passengers: number };

async function EditVehicle({ params }: Pick<PageProps<"/dashboard/provider/vehicles/[id]/edit">, "params">) {
  const { id } = await params;
  await requireRole("provider", `/dashboard/provider/vehicles/${id}/edit`);
  const [v, categories] = await Promise.all([loadOwnVehicle(id), api<Category[]>("/vehicle-categories", { auth: false })]);
  if (v.status === "SUSPENDED" || v.status === "ON_TRIP") redirect(`/dashboard/provider/vehicles/${id}`);
  const initial: Record<string, string> = {
    categoryId: v.categoryId, make: v.make, model: v.model, year: String(v.year), color: v.color, vin: v.vin,
    licensePlate: v.licensePlate, registrationState: v.registrationState, registrationExpiresAt: v.registrationExpiresAt.slice(0, 10),
    passengerCapacity: String(v.passengerCapacity), luggageCapacity: String(v.luggageCapacity),
    insuranceProvider: v.insuranceProvider, insurancePolicyNumber: v.insurancePolicyNumber, insuranceExpiresAt: v.insuranceExpiresAt.slice(0, 10),
  };
  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit {v.year} {v.make} {v.model}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{v.licensePlate}</p>
      </div>
      <p role="note" className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" /> Saving sends this car to admin review. It won&apos;t take rides until it&apos;s approved again.
      </p>
      <VehicleForm vehicleId={v.id} initial={initial} categories={categories.map((c) => ({ id: c.id, name: c.name, passengers: c.passengers }))} />
    </>
  );
}

/** The back link needs the id, which is read inside Suspense. */
async function BackToCar({ params }: Pick<PageProps<"/dashboard/provider/vehicles/[id]/edit">, "params">) {
  const { id } = await params;
  return (
    <Link href={`/dashboard/provider/vehicles/${id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Back to car
    </Link>
  );
}

export default function Page({ params }: PageProps<"/dashboard/provider/vehicles/[id]/edit">) {
  return (
    <ProviderSubpage>
      <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-2xl bg-muted" />}>
        <BackToCar params={params} />
        <EditVehicle params={params} />
      </Suspense>
    </ProviderSubpage>
  );
}
