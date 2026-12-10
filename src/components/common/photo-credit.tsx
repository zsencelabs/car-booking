import type { VehicleCategory } from "@/types";
import { cn } from "@/lib/utils";

/** The small "Photo: …" tag on a class photo. Nothing when there's no credit. */
export function PhotoCredit({ credit, className }: { credit: VehicleCategory["photoCredit"]; className?: string }) {
  if (!credit?.label) return null;
  const cls = cn("absolute rounded-full bg-black/45 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur", credit.href && "hover:text-white", className);
  return credit.href
    ? <a href={credit.href} target="_blank" rel="noopener noreferrer" className={cls}>Photo: {credit.label}</a>
    : <span className={cls}>Photo: {credit.label}</span>;
}
