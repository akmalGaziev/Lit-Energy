"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { Flavor, FlavorDraft } from "@/types";
import { flavorsStore, localFlavorRepository } from "@/lib/flavors";

interface FlavorsContextValue {
  flavors: Flavor[];
  /** false до гидратации: пока показываем сид, а не то, что в localStorage. */
  ready: boolean;
  getBySlug: (slug: string) => Flavor | undefined;
  addFlavor: (draft: FlavorDraft) => Promise<Flavor>;
  updateFlavor: (id: string, patch: Partial<FlavorDraft>) => Promise<Flavor>;
  removeFlavor: (id: string) => Promise<void>;
  resetFlavors: () => Promise<void>;
}

const FlavorsContext = createContext<FlavorsContextValue | null>(null);

/**
 * Признак завершённой гидратации без useEffect: на сервере и в первом
 * клиентском рендере false, дальше — true.
 */
const noopSubscribe = () => () => {};
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function FlavorsProvider({ children }: { children: React.ReactNode }) {
  // Сервер отдаёт сид, клиент после гидратации — содержимое localStorage.
  const flavors = useSyncExternalStore(
    flavorsStore.subscribe,
    flavorsStore.getSnapshot,
    flavorsStore.getServerSnapshot,
  );
  const ready = useIsHydrated();

  const addFlavor = useCallback(
    (draft: FlavorDraft) => localFlavorRepository.create(draft),
    [],
  );

  const updateFlavor = useCallback(
    (id: string, patch: Partial<FlavorDraft>) =>
      localFlavorRepository.update(id, patch),
    [],
  );

  const removeFlavor = useCallback(
    (id: string) => localFlavorRepository.remove(id),
    [],
  );

  const resetFlavors = useCallback(async () => {
    await localFlavorRepository.reset();
  }, []);

  const getBySlug = useCallback(
    (slug: string) => flavors.find((f) => f.slug === slug),
    [flavors],
  );

  const value = useMemo<FlavorsContextValue>(
    () => ({
      flavors,
      ready,
      getBySlug,
      addFlavor,
      updateFlavor,
      removeFlavor,
      resetFlavors,
    }),
    [
      flavors,
      ready,
      getBySlug,
      addFlavor,
      updateFlavor,
      removeFlavor,
      resetFlavors,
    ],
  );

  return (
    <FlavorsContext.Provider value={value}>{children}</FlavorsContext.Provider>
  );
}

export function useFlavors(): FlavorsContextValue {
  const ctx = useContext(FlavorsContext);
  if (!ctx) {
    throw new Error("useFlavors должен использоваться внутри <FlavorsProvider>");
  }
  return ctx;
}
