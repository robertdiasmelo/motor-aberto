import { describe, expect, it } from "vitest";
import { FRONT_AXLE_X, REAR_AXLE_X, VEHICLE_DIMENSIONS, WHEEL_RADIUS } from "./vehicleSystems.js";

describe("dimensões do blockout Gol G2", () => {
  it("usa as medidas públicas do veículo em metros", () => {
    expect(VEHICLE_DIMENSIONS.length).toBeCloseTo(3.807, 3);
    expect(VEHICLE_DIMENSIONS.width).toBeCloseTo(1.647, 3);
    expect(VEHICLE_DIMENSIONS.height).toBeCloseTo(1.411, 3);
    expect(VEHICLE_DIMENSIONS.wheelbase).toBeCloseTo(2.468, 3);
    expect(VEHICLE_DIMENSIONS.frontTrack).toBeCloseTo(1.388, 3);
    expect(VEHICLE_DIMENSIONS.rearTrack).toBeCloseTo(1.384, 3);
    expect(VEHICLE_DIMENSIONS.tireDiameter).toBeCloseTo(0.5752, 4);
    expect(VEHICLE_DIMENSIONS.rimDiameter).toBeCloseTo(0.3302, 4);
    expect(WHEEL_RADIUS).toBeCloseTo(0.2876, 4);
  });

  it("mantém entre-eixos e balanços coerentes com o comprimento", () => {
    expect(FRONT_AXLE_X).toBeCloseTo(-1.1435, 4);
    expect(REAR_AXLE_X).toBeCloseTo(1.3245, 4);
    expect(REAR_AXLE_X - FRONT_AXLE_X).toBeCloseTo(VEHICLE_DIMENSIONS.wheelbase, 4);
    expect(
      VEHICLE_DIMENSIONS.frontOverhang +
        VEHICLE_DIMENSIONS.wheelbase +
        VEHICLE_DIMENSIONS.rearOverhang,
    ).toBeCloseTo(VEHICLE_DIMENSIONS.length, 4);
  });
});
