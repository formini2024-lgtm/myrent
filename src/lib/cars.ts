export type CarCategory = "Economique" | "SUV" | "Luxe" | "Utilitaire";
export type Transmission = "Automatique" | "Manuelle";
export type Fuel = "Essence" | "Diesel" | "Hybride";

export type Car = {
  id: string;
  title: string;
  name: string;
  brand: string;
  description: string;
  category: CarCategory;
  seats: number;
  transmission: Transmission;
  fuel: Fuel;
  pricePerDay: number | null;
  image: string;
  features: string[];
  bookedDates: string[];
};

export function hasPrice(car: Car): boolean {
  return car.pricePerDay != null && car.pricePerDay > 0;
}

export function getCarDisplayTitle(car: Car): string {
  return car.title || `${car.brand} ${car.name}`;
}

export const WHATSAPP_NUMBER = "21655817131";

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getDatesInRange(start: Date, days: number): string[] {
  const keys: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function isCarAvailable(car: Car, start: Date, days: number): boolean {
  if (days < 1) return false;
  const range = getDatesInRange(start, days);
  return !range.some((date) => car.bookedDates.includes(date));
}

export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatPrice(amount: number): string {
  return `${amount} TND`;
}

export function formatPriceOrOnRequest(car: Car): string {
  if (!hasPrice(car)) return "Tarif sur demande";
  return formatPrice(car.pricePerDay!);
}

export function slugifyId(name: string, brand: string): string {
  return `${brand}-${name}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
