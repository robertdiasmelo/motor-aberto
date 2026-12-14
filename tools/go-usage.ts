import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import process from "node:process";

type Meter = {
  status: string;
  percent: number;
  resetsAt: string;
};

type UsageResponse = {
  usage?: Record<string, Meter>;
};

const KEY_PATH = join(homedir(), ".config", "motor-aberto", "go-usage.key");

async function readKey(): Promise<string | null> {
  const fromEnv = process.env.OPENCODE_GO_API_KEY?.trim();
  if (fromEnv) {
    return fromEnv;
  }

  try {
    const fromFile = (await readFile(KEY_PATH, "utf8")).trim();
    return fromFile.length > 0 ? fromFile : null;
  } catch {
    return null;
  }
}

const key = await readKey();

if (!key) {
  console.error("Chave do Go não encontrada.");
  console.error("");
  console.error("1. Crie uma personal API key no OpenCode Console.");
  console.error(`2. Salve em ${KEY_PATH} e rode: chmod 600 ${KEY_PATH}`);
  console.error("   ou exporte OPENCODE_GO_API_KEY.");
  console.error("Nunca commite essa chave.");
  process.exit(1);
}

const response = await fetch("https://opencode.ai/inference/go/v1/usage", {
  headers: {
    Authorization: `Bearer ${key}`,
  },
});

if (!response.ok) {
  console.error(`Falha ao consultar usage (${response.status}): ${await response.text()}`);
  process.exit(1);
}

const data = (await response.json()) as UsageResponse;
const labels: Record<string, string> = {
  rolling: "5 horas",
  weekly: "semana",
  monthly: "mês",
};

let found = false;

for (const [id, label] of Object.entries(labels)) {
  const meter = data.usage?.[id];
  if (!meter) {
    continue;
  }
  found = true;
  const reset = new Date(meter.resetsAt).toLocaleString("pt-BR");
  console.log(
    `${label.padEnd(8)} ${String(meter.percent).padStart(3)}%  ${meter.status.padEnd(12)} reset ${reset}`,
  );
}

if (!found) {
  console.log("A API respondeu sem medidores de usage.");
}
