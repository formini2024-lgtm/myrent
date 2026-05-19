import { NextResponse } from "next/server";

import { readCars } from "@/lib/car-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cars = await readCars();
    return NextResponse.json(cars);
  } catch {
    return NextResponse.json(
      { error: "Impossible de charger les véhicules" },
      { status: 500 }
    );
  }
}
