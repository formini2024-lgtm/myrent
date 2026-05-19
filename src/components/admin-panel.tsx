"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";

import { CarFormDialog } from "@/components/admin/car-form-dialog";
import { LogoWordmark } from "@/components/logo-wordmark";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Car } from "@/lib/cars";
import { formatPriceOrOnRequest, getCarDisplayTitle } from "@/lib/cars";
import { fr } from "@/lib/i18n/fr";

export function AdminPanel() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [cars, setCars] = useState<Car[]>([]);
  const [editing, setEditing] = useState<Car | null>(null);
  const [showForm, setShowForm] = useState(false);

  const checkSession = useCallback(async () => {
    const res = await fetch("/api/admin/session");
    const data = (await res.json()) as { authenticated: boolean };
    setAuthenticated(data.authenticated);
  }, []);

  const loadCars = useCallback(async () => {
    const res = await fetch("/api/admin/cars");
    if (!res.ok) return;
    setCars((await res.json()) as Car[]);
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authenticated) void loadCars();
  }, [authenticated, loadCars]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!res.ok) {
      setLoginError(fr.admin.wrongPin);
      return;
    }
    setAuthenticated(true);
    setPin("");
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setCars([]);
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (car: Car) => {
    setEditing(car);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(fr.admin.confirmDelete)) return;
    await fetch(`/api/admin/cars?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    void loadCars();
  };

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <LogoWordmark href="/" className="mb-8" />
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="font-heading">{fr.admin.title}</CardTitle>
            <CardDescription>{fr.admin.pinLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pin">{fr.admin.pinLabel}</Label>
                <Input
                  id="pin"
                  type="password"
                  inputMode="numeric"
                  placeholder={fr.admin.pinPlaceholder}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  autoComplete="off"
                />
              </div>
              {loginError && (
                <p className="text-sm text-destructive">{loginError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
              >
                {fr.admin.login}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:h-16">
          <LogoWordmark href="/" />
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="size-4" />
            {fr.admin.logout}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-semibold">
              {fr.admin.dashboard}
            </h1>
            <p className="text-sm text-muted-foreground">
              {cars.length} véhicule{cars.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="bg-brand text-brand-foreground hover:bg-brand/90"
          >
            <Plus className="size-4" />
            {fr.admin.addCar}
          </Button>
        </div>

        <CarFormDialog
          open={showForm}
          editing={editing}
          onOpenChange={(open) => {
            if (!open) closeForm();
            else setShowForm(true);
          }}
          onSaved={() => void loadCars()}
        />

        <ul className="mt-6 space-y-4">
          {cars.map((car) => (
            <li key={car.id}>
              <Card className="transition-shadow hover:shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {car.image && (
                      <Image
                        src={car.image}
                        alt={car.name}
                        fill
                        className="object-cover"
                        sizes="128px"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading font-semibold">
                      {getCarDisplayTitle(car)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {car.category} · {formatPriceOrOnRequest(car)} ·{" "}
                      {car.bookedDates.length} jour
                      {car.bookedDates.length !== 1 ? "s" : ""} bloqué
                      {car.bookedDates.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(car)}
                    >
                      <Pencil className="size-4" />
                      {fr.admin.editCar}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(car.id)}
                    >
                      <Trash2 className="size-4" />
                      {fr.admin.deleteCar}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
