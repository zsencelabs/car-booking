import "server-only";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api/server";
import type { Vehicle } from "@/lib/api/types";

/** One of the signed-in provider's vehicles, or a 404 page. */
export async function loadOwnVehicle(id: string) {
  try {
    return await api<Vehicle>(`/providers/me/vehicles/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
}
