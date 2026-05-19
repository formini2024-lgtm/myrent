"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { fr as dateFnsFr } from "date-fns/locale";
import {
  CalendarX,
  Fuel as FuelIcon,
  Gauge,
  ImageIcon,
  Loader2,
  Minus,
  Plus,
  Users,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/date-picker-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { Car, CarCategory, Fuel, Transmission } from "@/lib/cars";
import {
  formatPriceOrOnRequest,
  getCarDisplayTitle,
  slugifyId,
} from "@/lib/cars";
import {
  CATEGORIES,
  FUELS,
  fr,
  TRANSMISSIONS,
} from "@/lib/i18n/fr";
import { cn } from "@/lib/utils";

export type CarFormData = Omit<Car, "id"> & { id?: string };

const SUGGESTED_FEATURES = [
  "Climatisation",
  "Bluetooth",
  "USB",
  "GPS",
  "4x4",
  "Caméra",
  "Cuir",
  "Toit ouvrant",
  "Régulateur",
  "Caméra de recul",
] as const;

const emptyForm = (): CarFormData => ({
  title: "",
  name: "",
  brand: "",
  description: "",
  category: "Economique",
  seats: 5,
  transmission: "Manuelle",
  fuel: "Essence",
  pricePerDay: null,
  image: "",
  features: [],
  bookedDates: [],
});

type CarFormDialogProps = {
  open: boolean;
  editing: Car | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
      {children}
    </section>
  );
}

function PillGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors",
            value === opt
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background hover:bg-muted"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export function CarFormDialog({
  open,
  editing,
  onOpenChange,
  onSaved,
}: CarFormDialogProps) {
  const [form, setForm] = useState<CarFormData>(emptyForm());
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);
  const [customFeature, setCustomFeature] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const resetForm = (car: Car | null) => {
    setForm(car ? { ...car } : emptyForm());
    setNewDate(undefined);
    setCustomFeature("");
    setSaveError("");
  };

  useEffect(() => {
    if (open) resetForm(editing);
  }, [open, editing]);

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm(null);
    onOpenChange(next);
  };

  const imageValid = useMemo(() => {
    try {
      return Boolean(form.image && new URL(form.image).protocol.startsWith("http"));
    } catch {
      return false;
    }
  }, [form.image]);

  const toggleFeature = (feature: string) => {
    setForm((f) => ({
      ...f,
      features: f.features.includes(feature)
        ? f.features.filter((x) => x !== feature)
        : [...f.features, feature],
    }));
  };

  const addCustomFeature = () => {
    const trimmed = customFeature.trim();
    if (!trimmed || form.features.includes(trimmed)) return;
    setForm((f) => ({ ...f, features: [...f.features, trimmed] }));
    setCustomFeature("");
  };

  const addBookedDate = () => {
    if (!newDate) return;
    const key = format(newDate, "yyyy-MM-dd");
    if (form.bookedDates.includes(key)) {
      setNewDate(undefined);
      return;
    }
    setForm((f) => ({
      ...f,
      bookedDates: [...f.bookedDates, key].sort(),
    }));
    setNewDate(undefined);
  };

  const removeBookedDate = (date: string) => {
    setForm((f) => ({
      ...f,
      bookedDates: f.bookedDates.filter((d) => d !== date),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");

    const payload: Car = {
      id: editing?.id ?? slugifyId(form.name, form.brand),
      title:
        form.title.trim() || `${form.brand.trim()} ${form.name.trim()}`.trim(),
      name: form.name.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      category: form.category as CarCategory,
      seats: Number(form.seats),
      transmission: form.transmission as Transmission,
      fuel: form.fuel as Fuel,
      pricePerDay:
        form.pricePerDay != null && Number(form.pricePerDay) > 0
          ? Number(form.pricePerDay)
          : null,
      image: form.image.trim(),
      features: form.features,
      bookedDates: form.bookedDates,
    };

    const res = await fetch("/api/admin/cars", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      setSaveError(fr.admin.saveError);
      return;
    }

    onSaved();
    onOpenChange(false);
    resetForm(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton
        className="flex max-h-[min(92dvh,800px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
      >
        <DialogHeader className="shrink-0 border-b border-border px-5 py-4 text-left">
          <DialogTitle className="font-heading text-xl">
            {editing ? fr.admin.editCar : fr.admin.addCar}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? `${editing.brand} ${editing.name}`
              : "Remplissez les informations ci-dessous. Les champs marqués * sont obligatoires."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSave}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <div className="grid gap-8 lg:grid-cols-[1fr_240px]">
              <div className="space-y-8">
                <FormSection title={fr.admin.sections.identity}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="brand">
                        {fr.admin.fields.brand} *
                      </Label>
                      <Input
                        id="brand"
                        required
                        placeholder="Renault"
                        value={form.brand}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, brand: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">{fr.admin.fields.name} *</Label>
                      <Input
                        id="name"
                        required
                        placeholder="Clio 5"
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">{fr.admin.fields.title}</Label>
                    <Input
                      id="title"
                      value={form.title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, title: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">
                      {fr.admin.fields.description}
                    </Label>
                    <textarea
                      id="description"
                      className="flex min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          description: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{fr.admin.fields.category}</Label>
                    <PillGroup
                      options={CATEGORIES}
                      value={form.category}
                      onChange={(v) =>
                        setForm((f) => ({ ...f, category: v }))
                      }
                    />
                  </div>
                </FormSection>

                <Separator />

                <FormSection title={fr.admin.sections.specs}>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{fr.admin.fields.seats}</Label>
                      <div className="flex w-fit items-center gap-2 rounded-lg border border-input p-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={fr.admin.decreaseSeats}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              seats: Math.max(2, f.seats - 1),
                            }))
                          }
                        >
                          <Minus className="size-4" />
                        </Button>
                        <span className="min-w-8 text-center text-sm font-medium tabular-nums">
                          {form.seats}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={fr.admin.increaseSeats}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              seats: Math.min(12, f.seats + 1),
                            }))
                          }
                        >
                          <Plus className="size-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{fr.admin.fields.transmission}</Label>
                      <PillGroup
                        options={TRANSMISSIONS}
                        value={form.transmission}
                        onChange={(v) =>
                          setForm((f) => ({ ...f, transmission: v }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{fr.admin.fields.fuel}</Label>
                      <PillGroup
                        options={FUELS}
                        value={form.fuel}
                        onChange={(v) => setForm((f) => ({ ...f, fuel: v }))}
                      />
                    </div>
                  </div>
                </FormSection>

                <Separator />

                <FormSection title={fr.admin.sections.pricing}>
                  <div className="space-y-2">
                    <Label htmlFor="price">{fr.admin.fields.price}</Label>
                    <div className="relative">
                      <Input
                        id="price"
                        type="number"
                        min={0}
                        className="pr-14"
                        placeholder="Optionnel"
                        value={form.pricePerDay ?? ""}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            pricePerDay: e.target.value
                              ? Number(e.target.value)
                              : null,
                          }))
                        }
                      />
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">
                        TND
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {fr.admin.hints.price}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="image">{fr.admin.fields.image} *</Label>
                    <Input
                      id="image"
                      required
                      type="url"
                      placeholder="https://..."
                      value={form.image}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, image: e.target.value }))
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      {fr.admin.hints.image}
                    </p>
                  </div>
                </FormSection>

                <Separator />

                <FormSection title={fr.admin.fields.features}>
                  <p className="text-xs text-muted-foreground">
                    {fr.admin.hints.features}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_FEATURES.map((feat) => {
                      const active = form.features.includes(feat);
                      return (
                        <button
                          key={feat}
                          type="button"
                          onClick={() => toggleFeature(feat)}
                          className={cn(
                            "cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors",
                            active
                              ? "border-brand bg-brand/25 text-brand-foreground"
                              : "border-border hover:bg-muted"
                          )}
                        >
                          {feat}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder={fr.admin.customFeaturePlaceholder}
                      value={customFeature}
                      onChange={(e) => setCustomFeature(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomFeature();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addCustomFeature}
                    >
                      {fr.admin.addFeature}
                    </Button>
                  </div>
                </FormSection>

                <Separator />

                <FormSection title={fr.admin.sections.availability}>
                  <p className="text-xs text-muted-foreground">
                    {fr.admin.hints.bookedDates}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1 space-y-2">
                      <Label>{fr.admin.fields.bookedDates}</Label>
                      <DatePickerField
                        value={newDate}
                        onChange={setNewDate}
                        placeholder="Choisir une date"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      className="shrink-0"
                      disabled={!newDate}
                      onClick={addBookedDate}
                    >
                      <CalendarX className="size-4" />
                      {fr.admin.addDate}
                    </Button>
                  </div>
                  {form.bookedDates.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                      {form.bookedDates.map((date) => (
                        <li key={date}>
                          <Badge
                            variant="secondary"
                            className="gap-1 pr-1 font-normal"
                          >
                            {format(new Date(date + "T12:00:00"), "dd MMM yyyy", {
                              locale: dateFnsFr,
                            })}
                            <button
                              type="button"
                              aria-label="Retirer"
                              className="cursor-pointer rounded-full p-0.5 hover:bg-foreground/10"
                              onClick={() => removeBookedDate(date)}
                            >
                              <X className="size-3" />
                            </button>
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-4 text-center text-xs text-muted-foreground">
                      {fr.admin.noBookedDates}
                    </p>
                  )}
                </FormSection>
              </div>

              <aside className="hidden lg:block">
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {fr.admin.preview}
                </p>
                <CarPreview form={form} imageValid={imageValid} />
              </aside>
            </div>

            <div className="mt-6 lg:hidden">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {fr.admin.preview}
              </p>
              <CarPreview form={form} imageValid={imageValid} />
            </div>
          </div>

          <div className="shrink-0 border-t border-border bg-muted/30 px-5 py-4">
            {saveError && (
              <p className="mb-3 text-sm text-destructive">{saveError}</p>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={saving}
              >
                {fr.admin.cancel}
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-brand text-brand-foreground hover:bg-brand/90 sm:min-w-40"
              >
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {fr.admin.saving}
                  </>
                ) : (
                  fr.admin.save
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CarPreview({
  form,
  imageValid,
}: {
  form: CarFormData;
  imageValid: boolean;
}) {
  const previewCar = {
    ...form,
    title: form.title || `${form.brand} ${form.name}`.trim(),
  } as CarFormData;
  const title = getCarDisplayTitle(previewCar as Car);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="relative aspect-[16/10] bg-muted">
        {imageValid ? (
          <Image
            src={form.image}
            alt={title}
            fill
            className="object-cover"
            sizes="240px"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageIcon className="size-8 opacity-40" />
            <span className="text-xs">Aperçu photo</span>
          </div>
        )}
        {form.category && (
          <Badge className="absolute right-2 top-2 border-0 bg-foreground text-background">
            {form.category}
          </Badge>
        )}
      </div>
      <div className="space-y-2 p-4">
        <p className="font-heading text-lg font-semibold leading-tight">
          {title}
        </p>
        <p className="text-lg font-semibold text-brand-foreground">
          {formatPriceOrOnRequest(previewCar as Car)}
        </p>
        {form.description && (
          <p className="line-clamp-3 text-xs text-muted-foreground">
            {form.description}
          </p>
        )}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />
            {form.seats} places
          </span>
          <span className="inline-flex items-center gap-1">
            <Gauge className="size-3.5" />
            {form.transmission}
          </span>
          <span className="inline-flex items-center gap-1">
            <FuelIcon className="size-3.5" />
            {form.fuel}
          </span>
        </div>
        {form.features.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {form.features.slice(0, 4).map((f) => (
              <Badge key={f} variant="outline" className="text-[10px]">
                {f}
              </Badge>
            ))}
            {form.features.length > 4 && (
              <Badge variant="outline" className="text-[10px]">
                +{form.features.length - 4}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
