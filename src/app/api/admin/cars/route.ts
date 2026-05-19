import { NextResponse } from "next/server";

import { isAdminAuthenticated } from "@/lib/auth";
import { readCars, writeCars } from "@/lib/car-store";
import type { Car } from "@/lib/cars";
import { slugifyId } from "@/lib/cars";

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const cars = await readCars();
  return NextResponse.json(cars);
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as Omit<Car, "id"> & { id?: string };
  const cars = await readCars();
  const id = body.id?.trim() || slugifyId(body.name, body.brand);

  if (cars.some((c) => c.id === id)) {
    return NextResponse.json({ error: "ID déjà utilisé" }, { status: 400 });
  }

  const car: Car = {
    id,
    title: body.title?.trim() || `${body.brand} ${body.name}`.trim(),
    name: body.name,
    brand: body.brand,
    description: body.description ?? "",
    category: body.category,
    seats: Number(body.seats),
    transmission: body.transmission,
    fuel: body.fuel,
    pricePerDay:
      body.pricePerDay != null && Number(body.pricePerDay) > 0
        ? Number(body.pricePerDay)
        : null,
    image: body.image,
    features: body.features ?? [],
    bookedDates: body.bookedDates ?? [],
  };

  cars.push(car);
  await writeCars(cars);
  return NextResponse.json(car, { status: 201 });
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as Car;
  const cars = await readCars();
  const index = cars.findIndex((c) => c.id === body.id);

  if (index === -1) {
    return NextResponse.json({ error: "Véhicule introuvable" }, { status: 404 });
  }

  cars[index] = body;
  await writeCars(cars);
  return NextResponse.json(body);
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }

  const cars = await readCars();
  const filtered = cars.filter((c) => c.id !== id);

  if (filtered.length === cars.length) {
    return NextResponse.json({ error: "Véhicule introuvable" }, { status: 404 });
  }

  await writeCars(filtered);
  return NextResponse.json({ ok: true });
}
