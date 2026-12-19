import type {
  Applicability,
  Confidence,
  DataStatus,
  KitType,
  Part,
  PartKind,
} from "@motor-aberto/schema";

export type ReviewStatus = Part["review"]["status"];

export const REVIEW_LABELS: Record<ReviewStatus, string> = {
  draft: "em revisão",
  reviewed: "revisado",
  verified: "verificado",
};

export const CONFIDENCE_LABELS: Record<Confidence, string> = {
  low: "confiança baixa",
  medium: "confiança média",
  high: "confiança alta",
};

export const KIND_LABELS: Record<PartKind, string> = {
  structural: "estrutural",
  fastener: "fixador",
  seal: "vedação",
  gasket: "junta",
  bearing: "rolamento",
  bushing: "bucha",
  rotating: "móvel",
  valve: "válvula",
  spring: "mola",
  belt: "correia",
  pulley: "polia",
  pump: "bomba",
  filter: "filtro",
  hose: "mangueira",
  pipe: "tubulação",
  electrical: "elétrico",
  battery: "bateria",
  electric_motor: "motor elétrico",
  inverter: "inversor",
  controller: "controlador",
  sensor: "sensor",
  actuator: "atuador",
  bracket: "suporte",
  mount: "coxim",
  other: "outro",
};

export const DATA_STATUS_LABELS: Record<DataStatus, string> = {
  reviewed: "confirmado em fonte",
  "to-confirm": "confirmar na unidade",
};

export const APPLICABILITY_LABELS: Record<Applicability["status"], string> = {
  standard: "padrão",
  optional: "opcional",
  "to-confirm": "confirmar na unidade",
};

export const KIT_TYPE_LABELS: Record<KitType, string> = {
  fastener: "fixação",
  seal: "vedação",
  gasket: "junta",
  clamp: "abraçadeira",
  clip: "presilha",
  bushing: "bucha",
  mount: "coxim/suporte",
  pulley: "polia",
  hose: "mangueira",
  filter: "filtro",
  electrical: "elétrico",
  bulb: "lâmpada",
  fuse: "fusível",
  consumable: "insumo",
  other: "outros",
};
