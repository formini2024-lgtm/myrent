import { promises as fs } from "fs";
import path from "path";

import carsSeed from "../../data/cars.json";
import type { Car } from "@/lib/cars";

const DATA_PATH = path.join(process.cwd(), "data", "cars.json");

/** In-memory overlay when filesystem is read-only (Vercel serverless). */
let memoryCars: Car[] | null = null;

function seedCars(): Car[] {
  return carsSeed as Car[];
}

export async function readCars(): Promise<Car[]> {
  if (memoryCars) return memoryCars;

  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    return JSON.parse(raw) as Car[];
  } catch {
    return seedCars();
  }
}

export async function writeCars(cars: Car[]): Promise<void> {
  memoryCars = cars;
  try {
    await fs.writeFile(DATA_PATH, JSON.stringify(cars, null, 2), "utf-8");
  } catch {
    // Expected on Vercel — admin edits won't persist without external storage.
  }
}
