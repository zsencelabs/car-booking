import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MaskLines } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/** The page's last word: one primary action per audience. */
export function HowCta() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background py-20 text-center text-foreground md:py-28 lg:py-36">
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[140px]" />
      <div className="mx-auto max-w-3xl px-4">
        <p className="eyebrow mb-5">Ready when you are</p>
        <h2 className="display text-[2.75rem] md:text-7xl">
          <MaskLines lines={["Your next ride,", <span key="b" className="text-muted-foreground">sorted in a minute.</span>]} />
        </h2>
        <p className="mx-auto mt-6 max-w-md text-muted-foreground">Upfront price, verified driver, full refund before a driver accepts.</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/book" className={buttonVariants({ size: "lg", className: "h-12 w-full rounded-full px-7 text-[15px] sm:w-auto" })}>
            Book a ride<ArrowRight className="size-4" />
          </Link>
          <Link href="/drivers/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 w-full rounded-full px-6 text-[15px] sm:w-auto")}>
            Drive with us
          </Link>
          <Link href="/providers/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 w-full rounded-full px-6 text-[15px] sm:w-auto")}>
            Register your fleet
          </Link>
        </div>
      </div>
    </section>
  );
}
