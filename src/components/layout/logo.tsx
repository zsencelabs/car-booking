import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/config";
import { cn } from "@/lib/utils";

/**
 * The Rezerve logo. `mark` (default) is the R shield in a black tile plus the wordmark, sized for
 * headers and sidebars. `crest` is the full crest, for dark brand panels with room to spare.
 */
export function Logo({ variant = "mark", className }: { variant?: "mark" | "crest"; className?: string }) {
  if (variant === "crest") {
    return (
      <Link href="/" aria-label={`${BRAND.name} home`} className={cn("inline-block w-fit", className)}>
        <Image src="/brand/rezerve-logo.png" width={840} height={752} alt="" priority className="h-28 w-auto rounded-xl" sizes="128px" />
      </Link>
    );
  }
  return (
    <Link href="/" aria-label={`${BRAND.name} home`} className={cn("inline-flex items-center gap-2.5", className)}>
      <Image src="/brand/rezerve-mark.png" width={256} height={256} alt="" priority className="size-9 rounded-lg ring-1 ring-black/10 dark:ring-white/10" sizes="36px" />
      <span className="text-lg font-semibold uppercase leading-none tracking-[0.18em]">{BRAND.name}</span>
    </Link>
  );
}
