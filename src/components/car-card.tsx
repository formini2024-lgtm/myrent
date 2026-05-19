"use client";

import Image from "next/image";
import { Fuel, Gauge, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Car } from "@/lib/cars";
import { formatPriceOrOnRequest, getCarDisplayTitle, hasPrice } from "@/lib/cars";
import { fr } from "@/lib/i18n/fr";

type CarCardProps = {
  car: Car;
  available: boolean;
  onBook: (car: Car) => void;
};

export function CarCard({ car, available, onBook }: CarCardProps) {
  const showDailyRate = hasPrice(car);

  return (
    <Card className="overflow-hidden border-border/80 py-0 shadow-none transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] w-full bg-white">
        <Image
          src={car.image}
          alt={getCarDisplayTitle(car)}
          fill
          className="object-contain p-2"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <Badge
          className={`absolute right-3 top-3 border-0 ${
            available
              ? "bg-foreground text-background"
              : "bg-muted-foreground/90 text-background"
          }`}
        >
          {available ? fr.car.available : fr.car.unavailable}
        </Badge>
      </div>
      <CardHeader className="gap-1 px-4 pt-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardDescription className="text-xs uppercase tracking-wider">
              {car.brand}
            </CardDescription>
            <CardTitle className="font-heading text-lg leading-snug">
              {getCarDisplayTitle(car)}
            </CardTitle>
          </div>
          <Badge variant="outline" className="shrink-0 text-xs">
            {car.category}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-2">
        {car.description && (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {car.description}
          </p>
        )}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />
            {car.seats} {fr.car.seats}
          </span>
          <span className="inline-flex items-center gap-1">
            <Gauge className="size-3.5" />
            {car.transmission}
          </span>
          <span className="inline-flex items-center gap-1">
            <Fuel className="size-3.5" />
            {car.fuel}
          </span>
        </div>
        <p className="text-lg font-semibold tracking-tight text-brand-foreground">
          {formatPriceOrOnRequest(car)}
          {showDailyRate && (
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              {fr.car.perDay}
            </span>
          )}
        </p>
      </CardContent>
      <CardFooter className="px-4 pb-4">
        <Button
          className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
          disabled={!available}
          onClick={() => onBook(car)}
        >
          {available ? fr.car.book : fr.car.notAvailable}
        </Button>
      </CardFooter>
    </Card>
  );
}
