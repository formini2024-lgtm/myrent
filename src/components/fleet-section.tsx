"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { fr as dateFnsFr } from "date-fns/locale";
import { Filter } from "lucide-react";

import { BookingSheet } from "@/components/booking-sheet";
import { CarCard } from "@/components/car-card";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/date-picker-field";
import { FieldSelect } from "@/components/ui/field-select";
import { Label } from "@/components/ui/label";
import type { Car } from "@/lib/cars";
import { isCarAvailable } from "@/lib/cars";
import { useCars } from "@/hooks/use-cars";
import { CATEGORIES, fr } from "@/lib/i18n/fr";

export function FleetSection() {
  const { cars, loading, error } = useCars();
  const [filterStart, setFilterStart] = useState<Date>(new Date());
  const [filterDays, setFilterDays] = useState(3);
  const [category, setCategory] = useState("all");
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const displayCars = useMemo(() => {
    return cars
      .filter((car) => category === "all" || car.category === category)
      .filter((car) => {
        if (!showAvailableOnly) return true;
        return isCarAvailable(car, filterStart, filterDays);
      });
  }, [cars, category, filterStart, filterDays, showAvailableOnly]);

  const availableCount = useMemo(
    () =>
      cars.filter((car) => isCarAvailable(car, filterStart, filterDays)).length,
    [cars, filterStart, filterDays]
  );

  const dateLabel = format(filterStart, "dd MMM yyyy", { locale: dateFnsFr });

  const handleBook = (car: Car) => {
    setSelectedCar(car);
    setSheetOpen(true);
  };

  return (
    <section id="fleet" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {fr.fleet.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              {fr.fleet.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-end">
            <div className="space-y-2 sm:min-w-[180px]">
              <Label className="text-xs">{fr.fleet.startDate}</Label>
              <DatePickerField
                value={filterStart}
                onChange={(d) => d && setFilterStart(d)}
                align="end"
              />
            </div>

            <div className="space-y-2 sm:w-32">
              <Label className="text-xs">{fr.fleet.days}</Label>
              <FieldSelect
                value={String(filterDays)}
                onChange={(v) => setFilterDays(Number(v))}
                options={[1, 2, 3, 5, 7, 14, 30].map((d) => ({
                  value: String(d),
                  label: `${d} ${d > 1 ? fr.fleet.daysPlural : fr.fleet.day}`,
                }))}
              />
            </div>

            <div className="space-y-2 sm:min-w-[140px]">
              <Label className="text-xs">{fr.fleet.category}</Label>
              <FieldSelect
                value={category}
                onChange={setCategory}
                options={[
                  { value: "all", label: fr.fleet.all },
                  ...CATEGORIES.map((c) => ({ value: c, label: c })),
                ]}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="size-4" />
            {loading
              ? fr.fleet.loading
              : error
                ? fr.fleet.error
                : fr.fleet.availableCount(
                    availableCount,
                    cars.length,
                    filterDays,
                    dateLabel
                  )}
          </p>
          <Button
            variant={showAvailableOnly ? "default" : "outline"}
            size="sm"
            className={
              showAvailableOnly
                ? "bg-brand text-brand-foreground hover:bg-brand/90"
                : ""
            }
            onClick={() => setShowAvailableOnly((v) => !v)}
          >
            {showAvailableOnly
              ? fr.fleet.showingAvailableOnly
              : fr.fleet.showAvailableOnly}
          </Button>
        </div>

        {!loading && !error && displayCars.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                available={isCarAvailable(car, filterStart, filterDays)}
                onBook={handleBook}
              />
            ))}
          </div>
        )}

        {!loading && !error && displayCars.length === 0 && (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
            <p className="font-medium">{fr.fleet.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {fr.fleet.emptyDesc}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setShowAvailableOnly(false);
                setCategory("all");
              }}
            >
              {fr.fleet.reset}
            </Button>
          </div>
        )}
      </div>

      <BookingSheet
        car={selectedCar}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        defaultDays={filterDays}
        defaultStart={filterStart}
      />
    </section>
  );
}
