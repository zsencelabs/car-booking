import { MaskLines } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/** Eyebrow, two-line display heading and an intro, in the home page's style. */
export function SectionHead({ eyebrow, lines, intro, className, center }: {
  eyebrow: string;
  lines: [React.ReactNode, React.ReactNode?];
  intro?: React.ReactNode;
  className?: string;
  center?: boolean;
}) {
  const [first, second] = lines;
  return (
    <div className={cn("mb-10 grid gap-6 md:mb-14 lg:grid-cols-2 lg:items-end lg:gap-16", center && "text-center lg:grid-cols-1 lg:justify-items-center", className)}>
      <div>
        <p className="eyebrow mb-4 md:mb-5">{eyebrow}</p>
        <h2 className="display text-[2.5rem] md:text-6xl">
          <MaskLines lines={second ? [first, <span key="b" className="text-muted-foreground">{second}</span>] : [first]} />
        </h2>
      </div>
      {intro && <p className={cn("max-w-lg text-muted-foreground md:text-lg", center && "mx-auto")}>{intro}</p>}
    </div>
  );
}
