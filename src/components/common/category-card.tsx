import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, Users } from "lucide-react";
import { usd } from "@/lib/format";
import type { VehicleCategory } from "@/types";
import { cn } from "@/lib/utils";
import { isLocalUrl } from "@/lib/catalog-shared";
import { PhotoCredit } from "./photo-credit";

/**
 * A vehicle class; the whole card starts a booking with that class picked.
 * The link is stretched over the card so the photo credit can stay its own link.
 */
export function CategoryCard({ category, className }: { category: VehicleCategory; className?: string }) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card transition-[box-shadow,border-color] hover:border-primary/50 hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={category.image} alt={category.imageAlt || `${category.name} class`} fill unoptimized={isLocalUrl(category.image)}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold">
          <Link href={`/book?categoryId=${category.id}`} className="outline-none after:absolute after:inset-0 after:content-['']">
            {category.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
        <p className="mt-2 text-xs text-muted-foreground">e.g. {category.examples}</p>
        <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Users className="size-4" />{category.passengers}</span>
          <span className="flex items-center gap-1"><Briefcase className="size-4" />{category.luggage}</span>
          <span className="ml-auto font-medium text-foreground">base {usd(category.baseFare)}</span>
        </div>
        <p aria-hidden className="mt-4 flex items-center gap-1.5 border-t pt-4 text-sm font-medium text-brand-ink">
          Book {category.name}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </p>
      </div>
      <PhotoCreditOverPhoto credit={category.photoCredit} />
    </div>
  );
}

/** The credit sits in the photo's bottom-right corner, lifted above the card link. */
function PhotoCreditOverPhoto({ credit }: { credit: VehicleCategory["photoCredit"] }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 aspect-[16/10]">
      <PhotoCredit credit={credit} className="pointer-events-auto bottom-2 right-2 px-2 py-0.5" />
    </div>
  );
}
