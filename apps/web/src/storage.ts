export const LEGACY_VEHICLE_ID = "gol-1995-cli-16";

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Chave namespaced por veículo para progresso, desafio e quiz. */
export function vehicleStorageKey(vehicleId: string, key: string): string {
  return `motor-aberto:${vehicleId}:${key}`;
}

/**
 * Lê uma chave do veículo. Para o Gol (primeiro veículo do app), migra na
 * primeira leitura o formato antigo `motor-aberto:<key>` para não perder o
 * progresso de quem já usava o app antes da coleção existir.
 */
export function readVehicleStorage(
  vehicleId: string,
  key: string,
  storage: StorageLike | null = defaultStorage(),
): string | null {
  if (!storage) {
    return null;
  }

  const namespacedKey = vehicleStorageKey(vehicleId, key);
  try {
    const current = storage.getItem(namespacedKey);
    if (current !== null) {
      return current;
    }
    if (vehicleId === LEGACY_VEHICLE_ID) {
      const legacy = storage.getItem(`motor-aberto:${key}`);
      if (legacy !== null) {
        storage.setItem(namespacedKey, legacy);
        return legacy;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function writeVehicleStorage(
  vehicleId: string,
  key: string,
  value: string,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(vehicleStorageKey(vehicleId, key), value);
  } catch {
    // Sem storage: o estado vale só para esta sessão.
  }
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event("motor-aberto:progress"));
  }
}
