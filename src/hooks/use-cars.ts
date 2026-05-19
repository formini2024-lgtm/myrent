"use client";

import { useCallback, useEffect, useState } from "react";

import type { Car } from "@/lib/cars";

export function useCars() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cars");
      if (!res.ok) throw new Error("fetch failed");
      const data = (await res.json()) as Car[];
      setCars(data);
    } catch {
      setError("error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { cars, loading, error, refresh };
}
