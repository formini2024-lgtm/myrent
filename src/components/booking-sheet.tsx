"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/date-picker-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Car } from "@/lib/cars";
import {
  formatDateLabel,
  formatPriceOrOnRequest,
  getCarDisplayTitle,
  hasPrice,
  isCarAvailable,
} from "@/lib/cars";
import { fr } from "@/lib/i18n/fr";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type BookingSheetProps = {
  car: Car | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDays?: number;
  defaultStart?: Date;
};

export function BookingSheet({
  car,
  open,
  onOpenChange,
  defaultDays = 3,
  defaultStart,
}: BookingSheetProps) {
  const [startDate, setStartDate] = useState<Date | undefined>(
    defaultStart ?? new Date()
  );
  const [days, setDays] = useState(defaultDays);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (open) {
      setStartDate(defaultStart ?? new Date());
      setDays(defaultDays);
    }
  }, [open, defaultStart, defaultDays]);

  const available = useMemo(() => {
    if (!car || !startDate) return false;
    return isCarAvailable(car, startDate, days);
  }, [car, startDate, days]);

  const total =
    car && hasPrice(car) ? (car.pricePerDay ?? 0) * days : null;

  const whatsappHref = useMemo(() => {
    if (!car || !startDate || !available) return "#";
    return buildWhatsAppUrl({
      carTitle: getCarDisplayTitle(car),
      startDate: formatDateLabel(startDate),
      days,
      totalPrice: total,
      clientName: name,
      clientPhone: phone,
    });
  }, [car, startDate, days, available, total, name, phone]);

  if (!car) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92dvh] overflow-y-auto rounded-t-2xl px-4 pb-8 sm:mx-auto sm:max-w-lg"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-heading">
            {fr.booking.title(getCarDisplayTitle(car))}
          </SheetTitle>
          <SheetDescription>
            {car.description || fr.booking.description}
          </SheetDescription>
        </SheetHeader>

        <div className="relative mt-4 aspect-[16/9] overflow-hidden rounded-xl bg-white">
          <Image
            src={car.image}
            alt={getCarDisplayTitle(car)}
            fill
            className="object-contain p-2"
            sizes="100vw"
          />
        </div>

        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <Label>{fr.booking.startDate}</Label>
            <DatePickerField
              value={startDate}
              onChange={setStartDate}
              placeholder={fr.booking.selectDate}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="days">{fr.booking.days}</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={() => setDays((d) => Math.max(1, d - 1))}
                aria-label={fr.booking.decreaseDays}
              >
                −
              </Button>
              <Input
                id="days"
                type="number"
                min={1}
                max={30}
                value={days}
                onChange={(e) =>
                  setDays(Math.min(30, Math.max(1, Number(e.target.value) || 1)))
                }
                className="text-center"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={() => setDays((d) => Math.min(30, d + 1))}
                aria-label={fr.booking.increaseDays}
              >
                +
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">{fr.booking.name}</Label>
              <Input
                id="name"
                placeholder={fr.booking.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">{fr.booking.phone}</Label>
              <Input
                id="phone"
                type="tel"
                placeholder={fr.booking.phonePlaceholder}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div
            className={cn(
              "rounded-xl border p-4",
              available
                ? "border-brand/50 bg-brand/15"
                : "border-border bg-muted/50"
            )}
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{fr.booking.total}</span>
              <span className="text-lg font-semibold">
                {car ? formatPriceOrOnRequest(car) : ""}
                {total != null && total > 0 && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {days} {days > 1 ? "jours" : "jour"}
                  </span>
                )}
              </span>
            </div>
            <p
              className={cn(
                "mt-1 text-xs",
                available ? "text-foreground" : "text-destructive"
              )}
            >
              {available ? fr.booking.availableMsg : fr.booking.unavailableMsg}
            </p>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-medium text-white transition-colors hover:bg-[#20bd5a]",
              !available && "pointer-events-none cursor-not-allowed opacity-50"
            )}
            aria-disabled={!available}
          >
            <MessageCircle className="size-5" />
            {fr.booking.whatsapp}
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
