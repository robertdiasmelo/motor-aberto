import { execFileSync } from "node:child_process";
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

type AuthExportEntry = {
  integrationID?: string;
  active?: boolean;
  value?: {
    access?: string;
  };
};

type TokenSource = {
  token: string;
  source: "env" | "file" | "opencode-oauth";
};

const KEY_PATH = join(homedir(), ".config", "motor-aberto", "go-usage.key");

async function readPersonalKey(): Promise<TokenSource | null> {
  const fromEnv = process.env.OPENCODE_GO_API_KEY?.trim();
  if (fromEnv) {
    return { token: fromEnv, source: "env" };
  }

  try {
    const fromFile = (await readFile(KEY_PATH, "utf8")).trim();
    if (fromFile.length > 0) {
      return { token: fromFile, source: "file" };
    }
  } catch {
    // Sem chave pessoal: tenta o OAuth já conectado no OpenCode.
  }

  return null;
}

function readOpenCodeAccessToken(): TokenSource | null {
  try {
    const raw = execFileSync("opencode", ["auth", "export"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    const entries = JSON.parse(raw) as AuthExportEntry[];
    const entry = entries.find(
      (candidate) => candidate.integrationID === "opencode" && candidate.active,
    );
    const token = entry?.value?.access?.trim();

    return token ? { token, source: "opencode-oauth" } : null;
  } catch {
    return null;
  }
}

async function readToken(): Promise<TokenSource | null> {
  return (await readPersonalKey()) ?? readOpenCodeAccessToken();
}

const credentials = await readToken();

if (!credentials) {
  console.error("Nenhuma credencial do Go encontrada.");
  console.error("Conecte o OpenCode com /connect ou defina OPENCODE_GO_API_KEY.");
  console.error(`Como alternativa, salve uma personal API key em ${KEY_PATH}.`);
  console.error("Nunca commite essa chave.");
  process.exit(1);
}

const response = await fetch("https://opencode.ai/inference/go/v1/usage", {
  headers: {
    Authorization: `Bearer ${credentials.token}`,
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

const sourceLabel =
  credentials.source === "opencode-oauth" ? "OAuth do OpenCode" : "personal API key";
console.log(`Fonte: ${sourceLabel}`);
console.log("");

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
