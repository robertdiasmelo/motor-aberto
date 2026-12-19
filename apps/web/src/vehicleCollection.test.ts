import { describe, expect, it } from "vitest";
import {
  getCachedVehicleCatalog,
  getVehiclePreview,
  loadVehicleCatalog,
  vehicleCatalogManifest,
} from "./content";
import {
  buildVehicleSearch,
  plannedVehicleMeta,
  resolveVehicleId,
  vehicle3DTitle,
  vehiclePowertrainLabel,
  vehicleSubtitle,
} from "./vehicleCollection";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

describe("coleção de veículos no app", () => {
  it("carrega o Gol como padrão e mantém os próximos laboratórios no manifesto", async () => {
    expect(catalog.vehicle.id).toBe("gol-1995-cli-16");
    expect(getVehiclePreview("gol-1995-cli-16")?.model).toBe("Gol");
    expect(getCachedVehicleCatalog("gol-1995-cli-16")?.parts).toHaveLength(106);
    expect(await loadVehicleCatalog("gol-1995-cli-16")).toBe(catalog);
    await expect(loadVehicleCatalog("nao-existe")).rejects.toThrow(/não está ativo/);
    expect(vehicleCatalogManifest.defaultVehicleId).toBe("gol-1995-cli-16");
    expect(vehicleCatalogManifest.planned.map((item) => item.id)).toEqual([
      "planned-carbureted",
      "planned-civic-g10",
      "planned-hybrid",
      "planned-electric",
    ]);
  });

  it("resolve o veículo pela URL e ignora ids desconhecidos", () => {
    const ids = ["gol-1995-cli-16"];

    expect(resolveVehicleId("", ids, "gol-1995-cli-16")).toBe("gol-1995-cli-16");
    expect(resolveVehicleId("?veiculo=gol-1995-cli-16", ids, "gol-1995-cli-16")).toBe(
      "gol-1995-cli-16",
    );
    expect(resolveVehicleId("?veiculo=planned-electric", ids, "gol-1995-cli-16")).toBe(
      "gol-1995-cli-16",
    );
    expect(buildVehicleSearch("", "gol-1995-cli-16", "gol-1995-cli-16")).toBe("");
    expect(buildVehicleSearch("?tab=3d", "planned-x", "gol-1995-cli-16")).toBe(
      "?tab=3d&veiculo=planned-x",
    );
  });

  it("gera rótulos de trem de força para combustão, híbrido e elétrico", () => {
    expect(vehiclePowertrainLabel(catalog.vehicle)).toBe("AP-1600");
    expect(vehicleSubtitle(catalog.vehicle)).toBe("Volkswagen Gol CLi 1995 · AP-1600");
    expect(vehicle3DTitle(catalog.vehicle)).toBe("Motor AP-1600 em 3D");

    const electric = {
      ...catalog.vehicle,
      powertrain: "electric" as const,
      fuel: "eletricidade" as const,
      engine: undefined,
      electricMotor: { count: 1, powerKw: 100 },
      battery: { chemistry: "LFP", capacityKwh: 40 },
    };
    expect(vehiclePowertrainLabel(electric)).toBe("Elétrico");
    expect(vehicle3DTitle(electric)).toBe("Sistema elétrico em 3D");

    const hybrid = {
      ...catalog.vehicle,
      powertrain: "hybrid" as const,
      electricMotor: { count: 1, powerKw: 40 },
      battery: { chemistry: "NiMH", capacityKwh: 1.5 },
    };
    expect(vehiclePowertrainLabel(hybrid)).toBe("Híbrido · AP-1600");
    expect(vehicle3DTitle(hybrid)).toBe("Sistema híbrido AP-1600 em 3D");
  });

  it("descreve os laboratórios planejados com era e tecnologia", () => {
    const electric = vehicleCatalogManifest.planned.find((item) => item.id === "planned-electric");
    const carbureted = vehicleCatalogManifest.planned.find(
      (item) => item.id === "planned-carbureted",
    );

    expect(electric && plannedVehicleMeta(electric)).toContain("Elétrico");
    expect(carbureted && plannedVehicleMeta(carbureted)).toContain("Carburador");
  });
});
