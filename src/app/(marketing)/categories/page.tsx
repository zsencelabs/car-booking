import type { Metadata } from "next";
import { CategoryCard } from "@/components/common/category-card";
import { PageHero, Section } from "@/components/common/section";
import { getFleet } from "@/lib/catalog";

export const metadata: Metadata = { title: "Vehicle categories" };

export default async function Page() {
  const fleet = await getFleet();
  return (
    <>
      <PageHero title="Vehicle categories" subtitle="Pick the category that suits your trip. Prices shown are sample estimates." />
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fleet.map((c) => <CategoryCard key={c.id} category={c} />)}
        </div>
      </Section>
    </>
  );
}
