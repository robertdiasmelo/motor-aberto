import type { Vec3 } from "./explode.js";
import type { MeshSpec } from "./partViews.js";
import type { VehicleSystem } from "./vehicleSystems.js";

const HALF_PI = Math.PI / 2;

type Finish = {
  color?: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  envMapIntensity?: number;
};

function block(size: Vec3, position: Vec3, finish?: Finish, rotation?: Vec3): MeshSpec {
  return { type: "box", size, position, rotation, ...finish };
}

function grip(
  size: Vec3,
  position: Vec3,
  finish?: Finish,
  radius = 0.03,
  rotation?: Vec3,
): MeshSpec {
  return { type: "roundedBox", size, position, radius, rotation, ...finish };
}

function cyl(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: Vec3,
  rotation?: Vec3,
  finish?: Finish,
): MeshSpec {
  return { type: "cylinder", radiusTop, radiusBottom, height, position, rotation, ...finish };
}

function ring(
  radius: number,
  tubeRadius: number,
  position: Vec3,
  rotation?: Vec3,
  finish?: Finish,
): MeshSpec {
  return { type: "torus", radius, tube: tubeRadius, position, rotation, ...finish };
}

function orb(radius: number, position: Vec3, scale?: Vec3, finish?: Finish): MeshSpec {
  return { type: "sphere", radius, position, scale, ...finish };
}

function hose(points: Vec3[], radius: number, finish?: Finish, closed = false): MeshSpec {
  return { type: "tube", points, radius, closed, ...finish };
}

function twoPulleyBelt(
  x: number,
  firstCenter: [number, number],
  firstRadius: number,
  secondCenter: [number, number],
  secondRadius: number,
  arcSegments = 8,
): Vec3[] {
  const [c1y, c1z] = firstCenter;
  const [c2y, c2z] = secondCenter;
  const dy = c2y - c1y;
  const dz = c2z - c1z;
  const distance = Math.hypot(dy, dz);
  const phi = Math.atan2(dy, dz);
  const beta = Math.acos(Math.max(-1, Math.min(1, (firstRadius - secondRadius) / distance)));
  const thetaA = phi + beta;
  const thetaB = phi - beta;
  const points: Vec3[] = [];
  const push = (centerY: number, centerZ: number, radius: number, theta: number): void => {
    points.push([x, centerY + Math.sin(theta) * radius, centerZ + Math.cos(theta) * radius]);
  };

  push(c1y, c1z, firstRadius, thetaA);
  push(c2y, c2z, secondRadius, thetaA);
  for (let index = 1; index <= arcSegments; index += 1) {
    push(c2y, c2z, secondRadius, thetaA - (2 * beta * index) / arcSegments);
  }
  push(c1y, c1z, firstRadius, thetaB);
  for (let index = 1; index <= arcSegments; index += 1) {
    const sweep = Math.PI * 2 - 2 * beta;
    push(c1y, c1z, firstRadius, thetaB - (sweep * index) / arcSegments);
  }
  return points;
}

const rubber: Finish = { color: "#141619", metalness: 0.02, roughness: 0.92 };
const darkPlastic: Finish = { color: "#191c20", metalness: 0.06, roughness: 0.64 };
const midPlastic: Finish = { color: "#343a40", metalness: 0.08, roughness: 0.58 };
const darkSteel: Finish = { color: "#3f464d", metalness: 0.78, roughness: 0.4 };
const steel: Finish = { color: "#9aa3ab", metalness: 0.84, roughness: 0.3 };
const chrome: Finish = {
  color: "#d4d9de",
  metalness: 0.92,
  roughness: 0.14,
  envMapIntensity: 1.25,
};
const aluminum: Finish = { color: "#aeb6bc", metalness: 0.72, roughness: 0.42 };
const castIron: Finish = { color: "#4d5359", metalness: 0.62, roughness: 0.62 };
const brass: Finish = { color: "#c19a4b", metalness: 0.82, roughness: 0.3 };
const redCable: Finish = { color: "#a52a22", metalness: 0.05, roughness: 0.82 };
const blackCable: Finish = { color: "#141618", metalness: 0.04, roughness: 0.88 };
const blueCable: Finish = { color: "#2b5d8a", metalness: 0.05, roughness: 0.84 };
const glassLens: Finish = {
  color: "#dde6e1",
  metalness: 0.1,
  roughness: 0.06,
  clearcoat: 1,
  envMapIntensity: 1.4,
};
const lensFlute: Finish = {
  color: "#aebdb6",
  metalness: 0.22,
  roughness: 0.12,
  clearcoat: 0.7,
};
const redLens: Finish = {
  color: "#a4221b",
  metalness: 0.18,
  roughness: 0.08,
  clearcoat: 1,
  envMapIntensity: 1.2,
};
const amberLens: Finish = {
  color: "#d0811f",
  metalness: 0.16,
  roughness: 0.1,
  clearcoat: 1,
};
const clearLens: Finish = {
  color: "#e9ece6",
  metalness: 0.08,
  roughness: 0.12,
  clearcoat: 0.9,
};
const mirrorGlass: Finish = {
  color: "#afc0cb",
  metalness: 0.9,
  roughness: 0.07,
  clearcoat: 1,
  envMapIntensity: 1.45,
};
const batteryCase: Finish = { color: "#1c2126", metalness: 0.15, roughness: 0.68 };
const batteryTop: Finish = { color: "#2d343a", metalness: 0.2, roughness: 0.54 };
const seatFabric: Finish = { color: "#6d6056", metalness: 0.02, roughness: 0.94 };
const seatInsert: Finish = { color: "#8a7b6d", metalness: 0.02, roughness: 0.92 };
const carpet: Finish = { color: "#2b2d30", metalness: 0.02, roughness: 0.96 };
const dashPad: Finish = { color: "#1c1e21", metalness: 0.04, roughness: 0.8 };
const dashPlastic: Finish = { color: "#282b2f", metalness: 0.06, roughness: 0.66 };
const beltWeb: Finish = { color: "#1b1d1f", metalness: 0.02, roughness: 0.86 };
const heaterCore: Finish = { color: "#b0794c", metalness: 0.62, roughness: 0.4 };
const reservoir: Finish = {
  color: "#cfd8db",
  metalness: 0.05,
  roughness: 0.24,
  clearcoat: 0.55,
};
const gaugeFace: Finish = { color: "#0d0f11", metalness: 0.08, roughness: 0.42 };
const gaugeNeedle: Finish = { color: "#e06a3b", metalness: 0.08, roughness: 0.5 };
const lcdScreen: Finish = { color: "#355d59", metalness: 0.05, roughness: 0.18, clearcoat: 0.6 };
const whiteLabel: Finish = { color: "#d9ded9", metalness: 0.2, roughness: 0.5 };
const gripFinish: Finish = { color: "#25292d", metalness: 0.25, roughness: 0.48 };
const bodyPaintFinish: Finish = {
  color: "#a52620",
  metalness: 0.34,
  roughness: 0.3,
  clearcoat: 1,
};

const electricalSystem: VehicleSystem = {
  id: "electrical",
  name: "Elétrica, partida e carga",
  description:
    "Bateria, motor de partida, alternador com correia, caixa de fusíveis/relés e cabos de alimentação e terra.",
  color: "#f4c542",
  status: "detailed",
  labelPosition: [-1.38, 1.02, -0.3],
  labelExplodeOffset: [-0.09, -0.09, -0.01],
  meshes: [
    // Bateria, bandeja, terminais e fixação
    grip([0.3, 0.025, 0.24], [-1.42, 0.61, -0.54], darkSteel, 0.01),
    grip([0.25, 0.18, 0.19], [-1.42, 0.705, -0.54], batteryCase, 0.02),
    grip([0.23, 0.026, 0.17], [-1.42, 0.803, -0.54], batteryTop, 0.008),
    grip([0.004, 0.085, 0.12], [-1.547, 0.71, -0.54], whiteLabel, 0.002),
    grip([0.005, 0.028, 0.05], [-1.55, 0.742, -0.54], redCable, 0.002),
    grip([0.038, 0.016, 0.26], [-1.42, 0.822, -0.54], darkSteel, 0.005),
    cyl(0.015, 0.015, 0.032, [-1.47, 0.832, -0.5], undefined, brass),
    cyl(0.015, 0.015, 0.032, [-1.37, 0.832, -0.5], undefined, steel),
    grip([0.05, 0.018, 0.045], [-1.47, 0.813, -0.5], darkSteel, 0.006),
    grip([0.05, 0.018, 0.045], [-1.37, 0.813, -0.5], darkSteel, 0.006),
    // Cabos de alimentação e terra
    hose(
      [
        [-1.47, 0.845, -0.5],
        [-1.34, 0.89, -0.44],
        [-1.12, 0.84, -0.35],
        [-0.92, 0.7, -0.35],
        [-0.82, 0.62, -0.33],
      ],
      0.013,
      redCable,
    ),
    hose(
      [
        [-1.47, 0.845, -0.48],
        [-1.66, 0.79, -0.2],
        [-1.72, 0.69, 0.12],
        [-1.58, 0.6, 0.26],
      ],
      0.011,
      redCable,
    ),
    hose(
      [
        [-1.37, 0.842, -0.5],
        [-1.28, 0.75, -0.56],
        [-1.2, 0.61, -0.48],
        [-1.14, 0.5, -0.38],
      ],
      0.013,
      blackCable,
    ),
    hose(
      [
        [-1.15, 0.46, -0.34],
        [-1.34, 0.4, -0.5],
        [-1.58, 0.38, -0.56],
      ],
      0.012,
      blackCable,
    ),
    grip([0.04, 0.035, 0.035], [-1.6, 0.38, -0.56], steel, 0.008),
    // Motor de partida
    cyl(0.056, 0.056, 0.24, [-0.83, 0.54, -0.36], [0, 0, HALF_PI], darkSteel),
    cyl(0.06, 0.06, 0.025, [-0.95, 0.54, -0.36], [0, 0, HALF_PI], aluminum),
    cyl(0.04, 0.04, 0.08, [-0.68, 0.54, -0.36], [0, 0, HALF_PI], castIron),
    grip([0.03, 0.13, 0.13], [-0.64, 0.54, -0.36], darkSteel, 0.012),
    {
      type: "gear",
      radius: 0.038,
      teeth: 12,
      toothDepth: 0.008,
      height: 0.022,
      holeRadius: 0.013,
      position: [-0.6, 0.54, -0.36],
      rotation: [0, HALF_PI, 0],
      ...steel,
    },
    cyl(0.032, 0.032, 0.12, [-0.82, 0.615, -0.315], [0, 0, HALF_PI], midPlastic),
    cyl(0.012, 0.012, 0.025, [-0.87, 0.655, -0.315], undefined, brass),
    cyl(0.012, 0.012, 0.025, [-0.77, 0.655, -0.315], undefined, brass),
    // Alternador, polias e correia de acessórios
    cyl(0.092, 0.092, 0.15, [-1.48, 0.57, 0.27], [0, 0, HALF_PI], aluminum),
    cyl(0.075, 0.075, 0.025, [-1.395, 0.57, 0.27], [0, 0, HALF_PI], darkSteel),
    cyl(0.058, 0.058, 0.036, [-1.57, 0.57, 0.27], [0, 0, HALF_PI], darkSteel),
    ring(0.058, 0.011, [-1.592, 0.57, 0.27], [0, HALF_PI, 0], darkSteel),
    cyl(0.02, 0.02, 0.03, [-1.6, 0.57, 0.27], [0, 0, HALF_PI], steel),
    grip([0.15, 0.04, 0.06], [-1.4, 0.49, 0.35], darkSteel, 0.012),
    cyl(0.018, 0.018, 0.03, [-1.36, 0.58, 0.36], [0, 0, HALF_PI], brass),
    cyl(0.078, 0.078, 0.045, [-1.59, 0.47, 0.02], [0, 0, HALF_PI], darkSteel),
    cyl(0.062, 0.062, 0.02, [-1.62, 0.47, 0.02], [0, 0, HALF_PI], steel),
    {
      type: "belt",
      points: twoPulleyBelt(-1.6, [0.47, 0.02], 0.082, [0.57, 0.27], 0.066),
      width: 0.028,
      thickness: 0.007,
      closed: true,
      ...rubber,
    },
    // Caixa de fusíveis e relés
    grip([0.17, 0.1, 0.22], [-0.74, 0.86, 0.46], darkPlastic, 0.02),
    grip([0.185, 0.02, 0.235], [-0.74, 0.915, 0.46], midPlastic, 0.008),
    grip([0.11, 0.008, 0.17], [-0.75, 0.927, 0.46], { color: "#101214", roughness: 0.7 }, 0.003),
    ...[-0.62, -0.57, -0.52, -0.47].map(
      (z, index): MeshSpec =>
        grip(
          [0.018, 0.024, 0.026],
          [-0.765, 0.935, z],
          {
            color: ["#b64133", "#3d6e9e", "#c9a53a", "#4f8a57"][index],
            roughness: 0.55,
          },
          0.004,
        ),
    ),
    ...[-0.3, -0.25, -0.2, -0.15].map(
      (z, index): MeshSpec =>
        grip(
          [0.018, 0.024, 0.026],
          [-0.725, 0.935, z],
          {
            color: ["#d3d1c5", "#c2762e", "#b64133", "#3d6e9e"][index],
            roughness: 0.55,
          },
          0.004,
        ),
    ),
    grip([0.045, 0.036, 0.05], [-0.69, 0.935, 0.4], midPlastic, 0.008),
    grip([0.045, 0.036, 0.05], [-0.69, 0.935, 0.5], midPlastic, 0.008),
    grip([0.012, 0.022, 0.03], [-0.664, 0.94, 0.4], brass, 0.004),
    grip([0.012, 0.022, 0.03], [-0.664, 0.94, 0.5], brass, 0.004),
    hose(
      [
        [-0.74, 0.905, 0.35],
        [-0.79, 0.9, 0.2],
        [-0.77, 0.84, 0.02],
        [-0.9, 0.8, -0.18],
      ],
      0.017,
      blackCable,
    ),
  ],
};

const lightingSystem: VehicleSystem = {
  id: "lighting",
  name: "Iluminação e sinalização",
  description:
    "Faróis, lanternas traseiras, luz da placa, interruptor de luz de freio e chicotes elétricos.",
  color: "#fff1a8",
  status: "detailed",
  labelPosition: [0, 1.02, 0],
  labelExplodeOffset: [0.23, 0.72, -0.1],
  meshes: [
    ...([-1, 1] as const).flatMap((side): MeshSpec[] => [
      // Farol e lanterna de seta dianteira
      grip([0.1, 0.19, 0.44], [-1.82, 0.72, side * 0.5], darkPlastic, 0.022),
      grip([0.035, 0.2, 0.48], [-1.895, 0.72, side * 0.5], darkSteel, 0.012),
      orb(0.075, [-1.872, 0.72, side * 0.5], [0.3, 1, 1], chrome),
      orb(0.025, [-1.885, 0.72, side * 0.5], undefined, {
        color: "#f6e6a7",
        metalness: 0.1,
        roughness: 0.2,
        envMapIntensity: 1.2,
      }),
      grip([0.022, 0.175, 0.43], [-1.935, 0.72, side * 0.5], glassLens, 0.012),
      ...[-0.06, 0, 0.06].map(
        (offset): MeshSpec =>
          block([0.004, 0.012, 0.4], [-1.948, 0.72 + offset, side * 0.5], lensFlute),
      ),
      grip([0.07, 0.08, 0.1], [-1.89, 0.72, side * 0.66], darkPlastic, 0.015),
      grip([0.04, 0.065, 0.085], [-1.938, 0.72, side * 0.66], amberLens, 0.012),
      // Lanterna traseira
      grip([0.06, 0.37, 0.23], [1.885, 0.775, side * 0.59], darkPlastic, 0.022),
      grip([0.024, 0.2, 0.21], [1.925, 0.84, side * 0.59], redLens, 0.01),
      grip([0.024, 0.07, 0.21], [1.923, 0.705, side * 0.59], amberLens, 0.008),
      grip([0.024, 0.05, 0.21], [1.921, 0.645, side * 0.59], clearLens, 0.008),
      block([0.012, 0.008, 0.215], [1.94, 0.74, side * 0.59], darkPlastic),
      block([0.012, 0.008, 0.215], [1.94, 0.675, side * 0.59], darkPlastic),
      // Chicotes dos faróis e lanternas
      hose(
        [
          [-1.82, 0.82, side * 0.5],
          [-1.55, 0.88, side * 0.42],
          [-1.2, 0.9, side * 0.3],
          [-0.88, 0.88, side * 0.38],
          [-0.8, 0.87, 0.44],
        ],
        0.006,
        blackCable,
      ),
      hose(
        [
          [1.89, 0.86, side * 0.59],
          [1.55, 0.9, side * 0.5],
          [1.0, 0.9, side * 0.42],
          [0.4, 0.84, side * 0.36],
          [-0.2, 0.78, side * 0.32],
          [-0.55, 0.76, side * 0.32],
        ],
        0.005,
        blackCable,
      ),
    ]),
    // Luz da placa traseira
    grip([0.06, 0.035, 0.18], [1.878, 0.66, 0], darkPlastic, 0.01),
    grip([0.03, 0.018, 0.06], [1.918, 0.658, -0.045], clearLens, 0.006),
    grip([0.03, 0.018, 0.06], [1.918, 0.658, 0.045], clearLens, 0.006),
    // Interruptor da luz de freio, suporte e pedal
    grip([0.07, 0.08, 0.08], [-0.62, 0.66, 0.3], darkSteel, 0.015),
    grip([0.022, 0.26, 0.03], [-0.53, 0.47, 0.3], darkSteel, 0.008, [0, 0, -0.18]),
    grip([0.065, 0.1, 0.09], [-0.49, 0.34, 0.3], rubber, 0.02, [0, 0, -0.18]),
    grip([0.045, 0.055, 0.04], [-0.545, 0.57, 0.3], darkPlastic, 0.01),
    grip([0.02, 0.03, 0.02], [-0.51, 0.57, 0.3], midPlastic, 0.006),
    cyl(0.008, 0.008, 0.04, [-0.485, 0.57, 0.3], [0, 0, HALF_PI], steel),
    cyl(0.014, 0.014, 0.014, [-0.525, 0.57, 0.3], [0, 0, HALF_PI], brass),
    grip([0.03, 0.022, 0.03], [-0.57, 0.59, 0.3], midPlastic, 0.006),
    hose(
      [
        [-0.57, 0.59, 0.3],
        [-0.48, 0.63, 0.33],
        [-0.32, 0.66, 0.34],
        [-0.16, 0.64, 0.36],
      ],
      0.007,
      blueCable,
    ),
  ],
};

const instrumentationSystem: VehicleSystem = {
  id: "instrumentation",
  name: "Painel e instrumentação",
  description:
    "Mostradores com aros e ponteiros, cabo do velocímetro, chave de ignição/chave e chicote do painel.",
  color: "#5eead4",
  status: "detailed",
  labelPosition: [-0.48, 1.14, 0.35],
  labelExplodeOffset: [0.23, 0.41, 0.02],
  meshes: [
    // Capa e painel de instrumentos
    grip([0.15, 0.035, 0.37], [-0.49, 1.065, 0.35], dashPad, 0.018),
    grip([0.12, 0.14, 0.35], [-0.5, 0.98, 0.35], darkPlastic, 0.025),
    grip([0.012, 0.11, 0.31], [-0.437, 0.975, 0.35], darkSteel, 0.008),
    ...([0.27, 0.42] as const).flatMap((centerZ, index): MeshSpec[] => [
      ring(0.05, 0.007, [-0.427, 0.975, centerZ], [0, HALF_PI, 0], chrome),
      cyl(0.044, 0.044, 0.006, [-0.432, 0.975, centerZ], [0, 0, HALF_PI], gaugeFace),
      ...[-0.5, 0, 0.5].map(
        (angle): MeshSpec =>
          block(
            [0.004, 0.008, 0.008],
            [
              -0.427,
              0.975 + Math.cos(angle + Math.PI / 4) * 0.033,
              centerZ + Math.sin(angle + Math.PI / 4) * 0.033,
            ],
            whiteLabel,
            [angle, 0, 0],
          ),
      ),
      block(
        [0.004, 0.04, 0.005],
        [
          -0.424,
          0.975 + Math.cos(index === 0 ? 0.7 : -0.35) * 0.018,
          centerZ + Math.sin(index === 0 ? 0.7 : -0.35) * 0.018,
        ],
        gaugeNeedle,
        [index === 0 ? 0.7 : -0.35, 0, 0],
      ),
      cyl(0.007, 0.007, 0.012, [-0.422, 0.975, centerZ], [0, 0, HALF_PI], darkSteel),
    ]),
    grip([0.006, 0.025, 0.075], [-0.429, 0.94, 0.345], { color: "#202427", roughness: 0.5 }, 0.003),
    grip([0.006, 0.012, 0.022], [-0.425, 0.913, 0.3], { color: "#b34a35", roughness: 0.4 }, 0.002),
    grip([0.006, 0.012, 0.022], [-0.425, 0.913, 0.35], { color: "#d39a41", roughness: 0.4 }, 0.002),
    grip([0.006, 0.012, 0.022], [-0.425, 0.913, 0.4], { color: "#4f8a57", roughness: 0.4 }, 0.002),
    // Cabo do velocímetro da caixa de câmbio até o painel
    hose(
      [
        [-0.35, 0.52, -0.12],
        [-0.48, 0.62, -0.05],
        [-0.62, 0.72, 0.18],
        [-0.58, 0.88, 0.32],
        [-0.55, 0.95, 0.35],
      ],
      0.009,
      { color: "#2a2e32", metalness: 0.12, roughness: 0.72 },
    ),
    cyl(0.014, 0.014, 0.035, [-0.355, 0.525, -0.115], [0.4, 0, HALF_PI], brass),
    ring(0.017, 0.005, [-0.553, 0.945, 0.35], [0, HALF_PI, 0], darkSteel),
    ring(0.02, 0.006, [-0.565, 0.825, 0.26], [0, HALF_PI, 0], rubber),
    // Chave de ignição, miolo, chave e conector
    ring(0.045, 0.008, [-0.47, 0.87, 0.35], [0, HALF_PI, 0], darkSteel),
    grip([0.055, 0.055, 0.045], [-0.49, 0.885, 0.3], darkPlastic, 0.012),
    cyl(0.016, 0.016, 0.03, [-0.43, 0.885, 0.3], [0, 0, HALF_PI], chrome),
    ring(0.018, 0.004, [-0.413, 0.885, 0.3], [0, HALF_PI, 0], chrome),
    block([0.004, 0.003, 0.018], [-0.41, 0.885, 0.3], darkPlastic, [0, 0, 0.3]),
    cyl(0.005, 0.005, 0.035, [-0.395, 0.862, 0.294], [0, 0, 0.45], steel),
    grip([0.014, 0.045, 0.028], [-0.385, 0.833, 0.286], darkPlastic, 0.006, [0, 0, 0.45]),
    ring(0.015, 0.003, [-0.38, 0.8, 0.281], undefined, steel),
    grip([0.03, 0.022, 0.03], [-0.52, 0.86, 0.27], midPlastic, 0.006),
    hose(
      [
        [-0.52, 0.86, 0.27],
        [-0.56, 0.82, 0.23],
        [-0.61, 0.76, 0.19],
      ],
      0.007,
      blueCable,
    ),
  ],
};

const hvacSystem: VehicleSystem = {
  id: "hvac",
  name: "Ventilação e aquecimento",
  description:
    "Núcleo do aquecedor com mangueiras, ventoinha/soprador, comandos, difusores de ar e dutos sob o painel.",
  color: "#86efac",
  status: "detailed",
  labelPosition: [-0.58, 0.99, -0.18],
  labelExplodeOffset: [-0.18, 0.69, -0.38],
  meshes: [
    // Caixa do aquecedor e núcleo
    grip([0.16, 0.2, 0.32], [-0.6, 0.72, 0], darkPlastic, 0.025),
    grip([0.14, 0.025, 0.28], [-0.6, 0.825, 0], heaterCore, 0.008),
    ...[-0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12].map(
      (z): MeshSpec =>
        block([0.11, 0.006, 0.012], [-0.6, 0.84, z], {
          color: "#8a9399",
          metalness: 0.65,
          roughness: 0.4,
        }),
    ),
    grip([0.02, 0.12, 0.14], [-0.69, 0.74, 0.13], midPlastic, 0.008),
    hose(
      [
        [-0.66, 0.76, 0.12],
        [-0.78, 0.8, 0.16],
        [-0.96, 0.82, 0.12],
        [-1.08, 0.78, 0.06],
      ],
      0.018,
      rubber,
    ),
    hose(
      [
        [-0.66, 0.7, 0.16],
        [-0.82, 0.74, 0.2],
        [-1.02, 0.76, 0.2],
        [-1.13, 0.7, 0.16],
      ],
      0.018,
      rubber,
    ),
    ring(0.022, 0.005, [-1.06, 0.78, 0.065], [0, HALF_PI, 0], steel),
    ring(0.022, 0.005, [-1.1, 0.71, 0.155], [0, HALF_PI, 0], steel),
    // Soprador/ventoinha
    grip([0.2, 0.2, 0.18], [-0.6, 0.72, -0.25], darkPlastic, 0.04),
    cyl(0.085, 0.085, 0.03, [-0.705, 0.72, -0.25], [0, 0, HALF_PI], midPlastic),
    ring(0.085, 0.008, [-0.722, 0.72, -0.25], [0, HALF_PI, 0], darkPlastic),
    cyl(0.05, 0.05, 0.11, [-0.49, 0.72, -0.25], [0, 0, HALF_PI], darkSteel),
    cyl(0.022, 0.022, 0.02, [-0.43, 0.72, -0.25], [0, 0, HALF_PI], brass),
    ...[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map(
      (angle): MeshSpec =>
        block([0.006, 0.13, 0.022], [-0.724, 0.72, -0.25], darkSteel, [angle, 0, 0]),
    ),
    grip([0.05, 0.03, 0.06], [-0.55, 0.82, -0.31], midPlastic, 0.01),
    // Comandos de ventilação/aquecimento
    grip([0.035, 0.1, 0.23], [-0.49, 0.7, 0], darkPlastic, 0.012),
    ...[0.735, 0.7, 0.665].map(
      (y): MeshSpec => block([0.01, 0.012, 0.17], [-0.47, y, 0], darkPlastic),
    ),
    ...[
      [-0.04, 0.735],
      [0.03, 0.7],
      [0.06, 0.665],
    ].map(
      ([z, y]): MeshSpec =>
        grip([0.018, 0.02, 0.03], [-0.458, y ?? 0.7, z ?? 0], whiteLabel, 0.004),
    ),
    cyl(0.022, 0.022, 0.018, [-0.46, 0.69, 0.1], [0, 0, HALF_PI], darkSteel),
    block([0.004, 0.018, 0.004], [-0.448, 0.7, 0.1], whiteLabel),
    // Difusores de ar centrais e laterais
    grip([0.05, 0.065, 0.17], [-0.495, 0.885, 0], darkPlastic, 0.012),
    ...[0.872, 0.885, 0.898].map(
      (y): MeshSpec => block([0.014, 0.008, 0.14], [-0.475, y, 0], midPlastic),
    ),
    ...([-0.52, 0.52] as const).flatMap((z): MeshSpec[] => [
      grip([0.05, 0.06, 0.15], [-0.495, 0.885, z], darkPlastic, 0.012),
      ...[0.873, 0.885, 0.897].map(
        (y): MeshSpec => block([0.014, 0.008, 0.12], [-0.475, y, z], midPlastic),
      ),
    ]),
    grip([0.1, 0.06, 0.28], [-0.53, 0.86, 0], midPlastic, 0.015),
    ...([-0.45, 0.45] as const).map(
      (z): MeshSpec => grip([0.16, 0.05, 0.08], [-0.53, 0.87, z], midPlastic, 0.012),
    ),
  ],
};

const wipersSystem: VehicleSystem = {
  id: "wipers",
  name: "Limpadores e lavador",
  description:
    "Palhetas e braços do limpador, motor e articulação, reservatório, bomba e mangueiras do lavador.",
  color: "#60a5fa",
  status: "detailed",
  labelPosition: [-0.94, 1.14, 0],
  labelExplodeOffset: [0.07, -0.26, 0.19],
  meshes: [
    // Pivôs, braços e palhetas
    cyl(0.022, 0.022, 0.06, [-0.93, 0.955, -0.02], undefined, darkSteel),
    cyl(0.022, 0.022, 0.06, [-0.93, 0.955, 0.16], undefined, darkSteel),
    cyl(0.014, 0.014, 0.018, [-0.93, 0.995, -0.02], undefined, steel),
    cyl(0.014, 0.014, 0.018, [-0.93, 0.995, 0.16], undefined, steel),
    hose(
      [
        [-0.93, 0.985, -0.02],
        [-0.905, 1.0, -0.18],
        [-0.875, 1.02, -0.32],
      ],
      0.01,
      darkSteel,
    ),
    hose(
      [
        [-0.93, 0.99, 0.16],
        [-0.9, 1.005, 0.22],
        [-0.872, 1.025, 0.27],
      ],
      0.01,
      darkSteel,
    ),
    grip([0.015, 0.025, 0.44], [-0.872, 1.018, -0.32], darkPlastic, 0.008),
    grip([0.012, 0.012, 0.42], [-0.858, 1.004, -0.32], rubber, 0.005),
    grip([0.015, 0.025, 0.42], [-0.87, 1.023, 0.27], darkPlastic, 0.008),
    grip([0.012, 0.012, 0.4], [-0.856, 1.009, 0.27], rubber, 0.005),
    grip([0.02, 0.014, 0.05], [-0.86, 1.02, -0.32], steel, 0.005),
    grip([0.02, 0.014, 0.05], [-0.858, 1.025, 0.27], steel, 0.005),
    // Motor e articulação sob o capô
    cyl(0.045, 0.045, 0.14, [-0.98, 0.89, -0.12], [HALF_PI, 0, 0], darkSteel),
    grip([0.09, 0.09, 0.08], [-0.95, 0.92, 0.02], midPlastic, 0.018),
    block([0.18, 0.015, 0.02], [-0.93, 0.93, 0.06], darkSteel, [0, 0, 0.25]),
    hose(
      [
        [-0.92, 0.935, 0.05],
        [-0.925, 0.95, 0.16],
      ],
      0.007,
      steel,
    ),
    hose(
      [
        [-0.955, 0.935, 0.0],
        [-0.93, 0.95, -0.02],
      ],
      0.007,
      steel,
    ),
    grip([0.04, 0.03, 0.05], [-0.9, 0.88, 0.12], midPlastic, 0.008),
    // Reservatório do lavador, tampa e etiqueta
    grip([0.14, 0.17, 0.13], [-1.58, 0.62, -0.7], reservoir, 0.035),
    cyl(0.03, 0.03, 0.025, [-1.58, 0.718, -0.7], undefined, { color: "#d2b24a", roughness: 0.5 }),
    grip([0.008, 0.07, 0.09], [-1.648, 0.64, -0.7], whiteLabel, 0.003),
    grip([0.16, 0.015, 0.15], [-1.58, 0.535, -0.7], darkSteel, 0.006),
    // Bomba e mangueiras do lavador
    cyl(0.028, 0.028, 0.07, [-1.5, 0.55, -0.68], [0, 0, HALF_PI], darkPlastic),
    cyl(0.02, 0.02, 0.025, [-1.46, 0.55, -0.68], [0, 0, HALF_PI], midPlastic),
    hose(
      [
        [-1.46, 0.56, -0.67],
        [-1.28, 0.72, -0.64],
        [-1.1, 0.86, -0.55],
        [-0.98, 0.93, -0.36],
      ],
      0.006,
      blueCable,
    ),
    grip([0.03, 0.03, 0.04], [-0.975, 0.94, -0.32], midPlastic, 0.008),
    hose(
      [
        [-0.975, 0.94, -0.31],
        [-0.99, 0.94, -0.1],
        [-0.99, 0.945, 0.2],
        [-0.96, 0.955, 0.35],
      ],
      0.005,
      blueCable,
    ),
    hose(
      [
        [-0.975, 0.94, -0.34],
        [-0.96, 0.95, -0.35],
      ],
      0.005,
      blueCable,
    ),
    grip([0.025, 0.02, 0.035], [-0.95, 0.96, -0.35], darkPlastic, 0.006),
    grip([0.025, 0.02, 0.035], [-0.95, 0.96, 0.35], darkPlastic, 0.006),
    cyl(0.006, 0.006, 0.018, [-0.935, 0.965, -0.35], [0, 0, HALF_PI], brass),
    cyl(0.006, 0.006, 0.018, [-0.935, 0.965, 0.35], [0, 0, HALF_PI], brass),
  ],
};

const cabinSystem: VehicleSystem = {
  id: "cabin",
  name: "Cabine, segurança e acabamento",
  description:
    "Bancos dianteiros e traseiro, cintos de segurança, volante e coluna, painel, console, carpete, forrações e retrovisor interno.",
  color: "#e8b4b8",
  status: "detailed",
  labelPosition: [0.35, 1.5, 0],
  labelExplodeOffset: [0.16, 0.4, 0],
  meshes: [
    // Bancos dianteiros
    ...([-1, 1] as const).flatMap((side): MeshSpec[] => [
      grip([0.48, 0.022, 0.035], [0.02, 0.39, side * 0.34 - 0.13], darkSteel, 0.006),
      grip([0.48, 0.022, 0.035], [0.02, 0.39, side * 0.34 + 0.13], darkSteel, 0.006),
      grip([0.5, 0.03, 0.34], [0.02, 0.405, side * 0.34], darkSteel, 0.008),
      grip([0.5, 0.16, 0.43], [0.03, 0.5, side * 0.34], seatFabric, 0.055),
      grip([0.34, 0.025, 0.23], [0.02, 0.585, side * 0.34], seatInsert, 0.012),
      grip([0.46, 0.085, 0.07], [0.03, 0.555, side * 0.34 - 0.185], seatFabric, 0.03),
      grip([0.46, 0.085, 0.07], [0.03, 0.555, side * 0.34 + 0.185], seatFabric, 0.03),
      grip([0.19, 0.58, 0.43], [0.25, 0.84, side * 0.34], seatFabric, 0.055, [0, 0, -0.14]),
      grip([0.025, 0.38, 0.23], [0.156, 0.853, side * 0.34], seatInsert, 0.012, [0, 0, -0.14]),
      grip([0.13, 0.2, 0.25], [0.33, 1.22, side * 0.34], seatFabric, 0.04, [0, 0, -0.14]),
      cyl(0.01, 0.01, 0.08, [0.3, 1.13, side * 0.34 - 0.06], undefined, darkSteel),
      cyl(0.01, 0.01, 0.08, [0.3, 1.13, side * 0.34 + 0.06], undefined, darkSteel),
      // Cinto de 3 pontos dianteiro
      grip([0.008, 0.64, 0.05], [0.135, 0.895, side * 0.365], beltWeb, 0.006, [side * 0.595, 0, 0]),
      grip([0.05, 0.01, 0.36], [0.04, 0.62, side * 0.365], beltWeb, 0.006),
      grip([0.035, 0.055, 0.05], [0.03, 0.62, side * 0.18], darkSteel, 0.01),
      grip(
        [0.016, 0.02, 0.022],
        [0.011, 0.635, side * 0.18],
        { color: "#a43a30", roughness: 0.5 },
        0.004,
      ),
      grip([0.04, 0.05, 0.025], [0.22, 1.17, side * 0.56], darkSteel, 0.008),
      cyl(0.008, 0.008, 0.03, [0.22, 1.17, side * 0.57], [HALF_PI, 0, 0], steel),
      // Maçaneta e trava interna da porta
      grip([0.12, 0.025, 0.03], [-0.15, 0.84, side * 0.63], steel, 0.01),
      cyl(0.008, 0.008, 0.04, [-0.05, 0.885, side * 0.64], undefined, darkSteel),
      cyl(0.014, 0.014, 0.02, [-0.05, 0.91, side * 0.64], undefined, {
        color: "#8b3b32",
        roughness: 0.55,
      }),
    ]),
    // Banco traseiro
    grip([0.47, 0.16, 1.08], [0.855, 0.505, 0], seatFabric, 0.055),
    grip([0.33, 0.025, 0.78], [0.845, 0.59, 0], seatInsert, 0.015),
    grip([0.26, 0.55, 1.06], [1.105, 0.85, 0], seatFabric, 0.055, [0, 0, -0.18]),
    grip([0.03, 0.38, 0.78], [0.99, 0.872, 0], seatInsert, 0.012, [0, 0, -0.18]),
    ...([-0.34, 0.34] as const).flatMap((z): MeshSpec[] => [
      grip([0.13, 0.18, 0.24], [1.19, 1.18, z], seatFabric, 0.04, [0, 0, -0.18]),
      cyl(0.01, 0.01, 0.07, [1.165, 1.1, z], undefined, darkSteel),
    ]),
    ...([-1, 1] as const).flatMap((side): MeshSpec[] => [
      grip([0.008, 0.58, 0.045], [1.115, 0.895, side * 0.32], beltWeb, 0.006, [side * 0.348, 0, 0]),
      grip([0.03, 0.05, 0.04], [0.99, 0.62, side * 0.22], darkSteel, 0.009),
      grip([0.04, 0.045, 0.025], [1.25, 1.17, side * 0.43], darkSteel, 0.008),
    ]),
    // Volante, cubo, raios e coluna de direção
    cyl(0.045, 0.045, 0.26, [-0.49, 0.862, 0.35], [0, 0, HALF_PI], darkPlastic),
    grip([0.22, 0.1, 0.12], [-0.54, 0.88, 0.35], darkPlastic, 0.025),
    ring(0.185, 0.023, [-0.34, 0.925, 0.35], [0, HALF_PI, 0], rubber),
    grip([0.06, 0.1, 0.145], [-0.335, 0.925, 0.35], darkPlastic, 0.02),
    block([0.035, 0.028, 0.1], [-0.34, 0.925, 0.235], darkPlastic),
    block([0.035, 0.028, 0.1], [-0.34, 0.925, 0.465], darkPlastic),
    block([0.035, 0.11, 0.028], [-0.34, 0.81, 0.35], darkPlastic),
    cyl(0.028, 0.028, 0.006, [-0.302, 0.925, 0.35], [0, 0, HALF_PI], chrome),
    cyl(0.008, 0.008, 0.14, [-0.48, 0.9, 0.45], [HALF_PI, 0, 0], darkPlastic),
    grip([0.025, 0.025, 0.05], [-0.48, 0.9, 0.52], midPlastic, 0.008),
    // Painel, console, carpete, teto e forrações
    grip([0.25, 0.23, 1.24], [-0.615, 0.845, 0], dashPad, 0.05),
    grip([0.22, 0.035, 1.22], [-0.6, 0.965, 0], dashPad, 0.015),
    grip([0.12, 0.22, 1.18], [-0.52, 0.64, 0], dashPlastic, 0.02),
    grip([0.7, 0.2, 0.24], [-0.22, 0.515, 0], dashPlastic, 0.035),
    grip([0.58, 0.02, 0.2], [-0.2, 0.625, 0], dashPad, 0.01),
    grip([0.12, 0.08, 0.12], [-0.1, 0.66, 0.03], rubber, 0.025),
    hose(
      [
        [-0.1, 0.68, 0.03],
        [-0.11, 0.75, 0.03],
        [-0.12, 0.81, 0.03],
      ],
      0.012,
      darkSteel,
    ),
    orb(0.035, [-0.12, 0.835, 0.03], undefined, darkPlastic),
    hose(
      [
        [0.12, 0.62, 0.06],
        [0.22, 0.65, 0.07],
        [0.3, 0.675, 0.08],
      ],
      0.012,
      darkSteel,
    ),
    grip([0.12, 0.035, 0.04], [0.27, 0.678, 0.08], darkPlastic, 0.012),
    cyl(0.008, 0.008, 0.025, [0.335, 0.68, 0.08], [0, HALF_PI, 0], steel),
    grip([2.1, 0.025, 1.18], [0.3, 0.335, 0], carpet, 0.008),
    grip([0.46, 0.03, 1.16], [1.38, 0.975, 0], carpet, 0.012),
    ...([-1, 1] as const).flatMap((side): MeshSpec[] => [
      grip([1.1, 0.28, 0.03], [0.18, 0.76, side * 0.665], dashPlastic, 0.012),
      grip([0.4, 0.05, 0.07], [0.1, 0.685, side * 0.625], dashPad, 0.02),
    ]),
    // Retrovisor interno
    grip([0.035, 0.06, 0.19], [-0.34, 1.3, 0], darkPlastic, 0.012),
    grip([0.006, 0.048, 0.16], [-0.321, 1.3, 0], mirrorGlass, 0.006),
    hose(
      [
        [-0.4, 1.33, 0],
        [-0.36, 1.32, 0],
        [-0.345, 1.31, 0],
      ],
      0.008,
      darkPlastic,
    ),
    orb(0.014, [-0.345, 1.31, 0], undefined, darkSteel),
  ],
};

const comfortSystem: VehicleSystem = {
  id: "comfort",
  name: "Travas, vidros, retrovisores e áudio",
  description:
    "Fechaduras e maçanetas, máquinas de vidro com manivela, retrovisores externos/interno, rádio e alto-falantes.",
  color: "#c084fc",
  status: "detailed",
  labelPosition: [0.02, 1.02, -0.86],
  labelExplodeOffset: [-0.28, 0.24, -0.29],
  meshes: [
    ...([-1, 1] as const).flatMap((side): MeshSpec[] => [
      // Fechadura, maçaneta externa e cilindro
      grip([0.14, 0.12, 0.035], [0.46, 0.78, side * 0.74], darkSteel, 0.012),
      hose(
        [
          [0.55, 0.8, side * 0.76],
          [0.46, 0.82, side * 0.74],
          [0.4, 0.82, side * 0.73],
        ],
        0.006,
        steel,
      ),
      grip([0.18, 0.04, 0.03], [0.45, 0.815, side * 0.795], darkPlastic, 0.012),
      grip([0.14, 0.03, 0.025], [0.48, 0.815, side * 0.815], midPlastic, 0.01),
      cyl(0.016, 0.016, 0.025, [0.44, 0.815, side * 0.81], [HALF_PI, 0, 0], chrome),
      block([0.004, 0.018, 0.004], [0.44, 0.815, side * 0.825], darkPlastic),
      // Máquina do vidro dianteiro
      grip([0.55, 0.18, 0.025], [0.05, 0.82, side * 0.72], darkSteel, 0.012),
      grip([0.68, 0.035, 0.03], [0.05, 0.88, side * 0.735], midPlastic, 0.01),
      block([0.48, 0.025, 0.015], [0.08, 0.84, side * 0.742], steel, [0, 0, 0.35]),
      block([0.48, 0.025, 0.015], [0.08, 0.84, side * 0.744], steel, [0, 0, -0.35]),
      {
        type: "gear",
        radius: 0.06,
        teeth: 18,
        toothDepth: 0.01,
        height: 0.018,
        holeRadius: 0.018,
        position: [-0.15, 0.8, side * 0.735],
        ...steel,
      },
      cyl(0.03, 0.03, 0.03, [-0.15, 0.8, side * 0.725], [HALF_PI, 0, 0], darkPlastic),
      cyl(0.012, 0.012, 0.075, [-0.15, 0.8, side * 0.66], [HALF_PI, 0, 0], darkSteel),
      block([0.025, 0.09, 0.02], [-0.17, 0.75, side * 0.63], darkPlastic, [0, 0, 0.5]),
      cyl(0.016, 0.016, 0.045, [-0.205, 0.71, side * 0.605], [HALF_PI, 0, 0], gripFinish),
      // Retrovisor externo
      grip([0.13, 0.095, 0.08], [-0.62, 0.99, side * 0.86], bodyPaintFinish, 0.025),
      grip([0.05, 0.04, 0.07], [-0.63, 0.955, side * 0.815], dashPlastic, 0.012),
      grip([0.01, 0.075, 0.065], [-0.552, 0.992, side * 0.86], mirrorGlass, 0.008),
      // Alto-falante na porta
      cyl(0.07, 0.07, 0.022, [-0.12, 0.68, side * 0.645], [HALF_PI, 0, 0], darkPlastic),
      ring(0.07, 0.008, [-0.12, 0.68, side * 0.632], undefined, darkSteel),
      cyl(0.026, 0.052, 0.02, [-0.12, 0.68, side * 0.633], [HALF_PI, 0, 0], midPlastic),
      cyl(0.02, 0.02, 0.018, [-0.12, 0.68, side * 0.62], [HALF_PI, 0, 0], darkSteel),
    ]),
    // Travamento da tampa traseira
    grip([0.04, 0.1, 0.1], [1.875, 0.86, 0], darkSteel, 0.012),
    grip([0.05, 0.04, 0.3], [1.89, 0.885, 0], darkPlastic, 0.012),
    cyl(0.016, 0.016, 0.025, [1.87, 0.84, 0.14], [HALF_PI, 0, 0], chrome),
    // Rádio e comandos
    grip([0.08, 0.085, 0.24], [-0.5, 0.82, 0], darkPlastic, 0.015),
    grip([0.012, 0.08, 0.23], [-0.455, 0.82, 0], midPlastic, 0.006),
    grip([0.006, 0.03, 0.11], [-0.447, 0.838, 0], lcdScreen, 0.004),
    grip([0.005, 0.012, 0.07], [-0.447, 0.865, 0], darkPlastic, 0.003),
    ...([-0.095, 0.095] as const).map(
      (z): MeshSpec => cyl(0.016, 0.016, 0.016, [-0.44, 0.795, z], [0, 0, HALF_PI], darkSteel),
    ),
    ...[
      [-0.05, 0.8],
      [-0.02, 0.8],
      [0.02, 0.8],
      [0.05, 0.8],
    ].map(
      ([z, y]): MeshSpec =>
        grip([0.008, 0.012, 0.022], [-0.444, y ?? 0.8, z ?? 0], whiteLabel, 0.003),
    ),
    grip([0.018, 0.018, 0.035], [-0.447, 0.815, 0], gaugeNeedle, 0.004),
    hose(
      [
        [-0.54, 0.82, 0.08],
        [-0.58, 0.86, 0.1],
        [-0.62, 0.9, 0.15],
      ],
      0.007,
      blueCable,
    ),
  ],
};

export const GOL_AUXILIARY_VEHICLE_SYSTEMS: VehicleSystem[] = [
  electricalSystem,
  lightingSystem,
  instrumentationSystem,
  hvacSystem,
  wipersSystem,
  cabinSystem,
  comfortSystem,
];

export const GOL_AUXILIARY_SYSTEM_MESHES: Readonly<Record<string, MeshSpec[]>> = Object.fromEntries(
  GOL_AUXILIARY_VEHICLE_SYSTEMS.map((system) => [system.id, system.meshes]),
);
