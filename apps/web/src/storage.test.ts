import { describe, expect, it } from "vitest";
import {
  LEGACY_VEHICLE_ID,
  readVehicleStorage,
  type StorageLike,
  vehicleStorageKey,
  writeVehicleStorage,
} from "./storage";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Record<string, string>;
} {
  const data: Record<string, string> = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

describe("storage por veículo", () => {
  it("namespacia as chaves pelo id do veículo", () => {
    expect(vehicleStorageKey("gol-1995-cli-16", "quiz-best")).toBe(
      "motor-aberto:gol-1995-cli-16:quiz-best",
    );
  });

  it("migra o progresso antigo do Gol na primeira leitura", () => {
    const storage = memoryStorage({ "motor-aberto:quiz-best": "8" });

    expect(readVehicleStorage(LEGACY_VEHICLE_ID, "quiz-best", storage)).toBe("8");
    expect(storage.data["motor-aberto:gol-1995-cli-16:quiz-best"]).toBe("8");
    expect(readVehicleStorage("civic-g10", "quiz-best", storage)).toBeNull();
  });

  it("grava e lê valores isolados por veículo", () => {
    const storage = memoryStorage();

    writeVehicleStorage("civic-g10", "quiz-best", "6", storage);
    writeVehicleStorage("gol-1995-cli-16", "quiz-best", "9", storage);

    expect(readVehicleStorage("civic-g10", "quiz-best", storage)).toBe("6");
    expect(readVehicleStorage("gol-1995-cli-16", "quiz-best", storage)).toBe("9");
  });

  it("não quebra quando o storage lança erro", () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("cheio");
      },
    };

    expect(readVehicleStorage("gol-1995-cli-16", "x", broken)).toBeNull();
    expect(() => writeVehicleStorage("gol-1995-cli-16", "x", "1", broken)).not.toThrow();
  });
});
