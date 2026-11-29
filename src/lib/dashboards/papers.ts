import type { Vehicle } from "@/lib/api/types";
import type { PapersVehicle } from "./types";

/** Papers this close to expiry are flagged. */
export const PAPERS_WARN_DAYS = 30;

/** The most pressing of a vehicle's registration and insurance dates, or null when both are well ahead. */
export function papersDue(v: Vehicle): PapersVehicle["due"] {
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  const left = (iso: string) => Math.round((Date.parse(iso.slice(0, 10)) - today) / 86_400_000);
  const [what, days] = ([["Registration", left(v.registrationExpiresAt)], ["Insurance", left(v.insuranceExpiresAt)]] as const)
    .reduce((a, b) => (b[1] < a[1] ? b : a));
  if (v.status === "EXPIRED_DOCUMENTS" || days <= 0) return { label: `${days <= 0 ? what : "Papers"} expired`, expired: true };
  if (days <= PAPERS_WARN_DAYS) return { label: `${what} expires in ${days} ${days === 1 ? "day" : "days"}`, expired: false };
  return null;
}
