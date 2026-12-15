import { describe, expect, it } from "vitest";
import { catalog, getPartConnections } from "./content";

describe("modelo Lego do motor", () => {
  it("expõe ocorrências com quantidade e relações por peça", () => {
    const headBolts = catalog.occurrencesByPartId.get("part.engine.head-bolts") ?? [];
    const headGasketConnections = getPartConnections("part.engine.head-gasket");

    expect(catalog.occurrences).toHaveLength(25);
    expect(catalog.relations).toHaveLength(21);
    expect(catalog.vehicle.dimensions).toMatchObject({
      lengthMm: 3807,
      widthMm: 1647,
      heightMm: 1411,
      wheelbaseMm: 2468,
      frontTrackMm: 1388,
      rearTrackMm: 1384,
      groundClearanceMm: 120,
    });
    expect(catalog.vehicle.wheels).toMatchObject({
      tire: "175/70 R13",
      tireWidthMm: 175,
      tireDiameterMm: 575.2,
      rimDiameterMm: 330.2,
      boltPattern: "4x100",
      centerBoreMm: 57.1,
    });
    expect(headBolts[0]?.quantity).toBe(10);
    expect(headGasketConnections).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: "sealsBetween",
          direction: "from",
          otherNames: expect.arrayContaining(["Bloco do motor", "Cabeçote"]),
        }),
      ]),
    );
  });

  it("mostra as relações recebidas pela peça", () => {
    const blockConnections = getPartConnections("part.engine.block");
    const incomingHeadGasket = blockConnections.find(
      (connection) => connection.id === "rel.engine.head-gasket.seals.incoming",
    );

    expect(incomingHeadGasket).toMatchObject({
      type: "sealsBetween",
      direction: "to",
      otherNames: ["Junta do cabeçote"],
    });
  });
});
