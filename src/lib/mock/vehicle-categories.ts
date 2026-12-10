import type { VehicleCategory } from "@/types";

const unsplash = (name: string, username: string) => ({
  label: `${name} / Unsplash`,
  href: `https://unsplash.com/@${username}?utm_source=rezerve&utm_medium=referral`,
});

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  { id: "economy", name: "Economy", description: "Affordable everyday rides for up to 4.", passengers: 4, luggage: 2, baseFare: 3.5, perKm: 0.9, examples: "Toyota Corolla, Honda Civic", eta: "3 min", image: "/vehicles/economy.jpg", imageAlt: "A black compact sedan in a parking lot", photoCredit: unsplash("jacob S", "jakeisnicee") },
  { id: "comfort", name: "Comfort", description: "Newer cars with extra legroom and quiet cabins.", passengers: 4, luggage: 3, baseFare: 5, perKm: 1.15, examples: "Toyota Camry, Hyundai Sonata", eta: "5 min", image: "/vehicles/comfort.jpg", imageAlt: "A grey midsize sedan parked at night", photoCredit: unsplash("Kevin Bonilla", "kevinography") },
  { id: "premium", name: "Premium", description: "Top-rated drivers in high-end sedans.", passengers: 4, luggage: 3, baseFare: 8, perKm: 1.6, examples: "BMW 5 Series, Audi A6", eta: "6 min", image: "/vehicles/premium.jpg", imageAlt: "A white executive sedan at sunset", photoCredit: unsplash("Martin Katler", "martinkatler") },
  { id: "suv", name: "SUV", description: "Spacious rides for groups and extra luggage.", passengers: 6, luggage: 5, baseFare: 9, perKm: 1.8, examples: "Chevrolet Tahoe, Toyota Highlander", eta: "7 min", image: "/vehicles/suv.jpg", imageAlt: "A black full-size SUV below desert cliffs", photoCredit: unsplash("Aditya Vyas", "aditya1702") },
  { id: "luxury", name: "Luxury", description: "Chauffeur-class experience for special occasions.", passengers: 3, luggage: 3, baseFare: 15, perKm: 2.6, examples: "Mercedes S-Class, Cadillac Escalade", eta: "10 min", image: "/vehicles/luxury.jpg", imageAlt: "A black Mercedes-Benz S-Class sedan", photoCredit: unsplash("Nika Tabatadze", "tabatanika") },
  { id: "van", name: "Van", description: "Large groups of up to 8 with room for bags.", passengers: 8, luggage: 8, baseFare: 12, perKm: 2.0, examples: "Chrysler Pacifica, Mercedes Sprinter", eta: "12 min", image: "/vehicles/van.jpg", imageAlt: "A white passenger van at sunset", photoCredit: unsplash("Fachy Marín", "fachymarin") },
];
