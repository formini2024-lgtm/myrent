import { promises as fs } from "fs";
import path from "path";

import type { Car } from "@/lib/cars";

const DATA_PATH = path.join(process.cwd(), "data", "cars.json");

export async function readCars(): Promise<Car[]> {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Car[];
}

export async function writeCars(cars: Car[]): Promise<void> {
  await fs.writeFile(DATA_PATH, JSON.stringify(cars, null, 2), "utf-8");
}
