import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST_DIR = "apps/web/dist";
const ASSETS_DIR = join(DIST_DIR, "assets");
const MODELS_DIR = join(DIST_DIR, "models");

const KB = 1024;
const MB = 1024 * KB;

type BudgetCheck = {
  label: string;
  actual: number;
  limit: number;
  format: "kb" | "mb" | "count";
};

function gzipSize(path: string): number {
  return gzipSync(readFileSync(path)).length;
}

function rawSize(path: string): number {
  return statSync(path).size;
}

function listFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = join(directory, entry);
    return statSync(fullPath).isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

function formatValue(value: number, format: BudgetCheck["format"]): string {
  if (format === "kb") {
    return `${(value / KB).toFixed(1)} KB`;
  }
  if (format === "mb") {
    return `${(value / MB).toFixed(2)} MB`;
  }
  return String(value);
}

const errors: string[] = [];

const requiredArtifacts = [
  "index.html",
  "sw.js",
  "_headers",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest",
];
for (const artifact of requiredArtifacts) {
  if (!existsSync(join(DIST_DIR, artifact))) {
    errors.push(`Artefato de build ausente: ${DIST_DIR}/${artifact}`);
  }
}

// O GLTFLoader converte texturas embutidas dos GLBs em URLs blob: e as busca
// via fetch; sem `blob:` em connect-src a CSP bloqueia as texturas (pneus e
// demais superfícies texturizadas ficam brancos/brilhantes só em produção).
const headersPath = join(DIST_DIR, "_headers");
if (existsSync(headersPath)) {
  const headers = readFileSync(headersPath, "utf8");
  const csp = headers.match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? "";
  if (!/connect-src[^;]*'self'[^;]*\bblob:/.test(csp)) {
    errors.push("CSP sem `blob:` em connect-src (texturas embutidas dos GLBs não carregam).");
  }
}

const assetFiles = existsSync(ASSETS_DIR) ? readdirSync(ASSETS_DIR) : [];
const catalogJs = assetFiles.filter((file) => /^index-.*\.js$/.test(file));
const viewerJs = assetFiles.filter((file) => /^EngineViewer-.*\.js$/.test(file));
const contentJs = assetFiles.filter(
  (file) =>
    file.endsWith(".js") && !/^index-.*\.js$/.test(file) && !/^EngineViewer-.*\.js$/.test(file),
);
const cssFiles = assetFiles.filter((file) => file.endsWith(".css"));

if (catalogJs.length === 0) {
  errors.push("Chunk principal do catálogo (assets/index-*.js) não encontrado no build.");
}
if (viewerJs.length === 0) {
  errors.push("Chunk lazy do viewer (assets/EngineViewer-*.js) não encontrado no build.");
}

const glbFiles = listFiles(MODELS_DIR).filter((file) => file.endsWith(".glb"));
const glbSizes = glbFiles.map((file) => ({
  file: file.slice(DIST_DIR.length + 1),
  size: rawSize(file),
}));
const totalGlb = glbSizes.reduce((total, entry) => total + entry.size, 0);
const largestGlb = glbSizes.reduce((largest, entry) => Math.max(largest, entry.size), 0);

const checks: BudgetCheck[] = [
  {
    label: "JS inicial do shell (gzip)",
    actual: catalogJs.reduce((total, file) => total + gzipSize(join(ASSETS_DIR, file)), 0),
    limit: 145 * KB,
    format: "kb",
  },
  {
    label: "Chunks de conteúdo sob demanda (gzip)",
    // 150 → 160 KB (Lote 3) → 180 KB (Lote 4): freios/suspensão e transmissão/rodas
    // somaram 11 fichas, 21 kits, 8 procedimentos e 4 diagnósticos; os chunks seguem sob demanda por sistema.
    actual: contentJs.reduce((total, file) => total + gzipSize(join(ASSETS_DIR, file)), 0),
    limit: 180 * KB,
    format: "kb",
  },
  {
    label: "Chunk lazy do viewer (gzip)",
    actual: viewerJs.reduce((total, file) => total + gzipSize(join(ASSETS_DIR, file)), 0),
    limit: 465 * KB,
    format: "kb",
  },
  {
    label: "CSS total (gzip)",
    // 17.0 → 17.5 KB: ficha em camadas (Entender/No carro/Oficina) e tabelas de
    // fatos/kits do ADR 0004; o bloco novo foi compactado para ~0,3 KB gzip.
    actual: cssFiles.reduce((total, file) => total + gzipSize(join(ASSETS_DIR, file)), 0),
    limit: 17.5 * KB,
    format: "kb",
  },
  {
    label: "Total de GLBs",
    actual: totalGlb,
    limit: 5 * MB,
    format: "mb",
  },
  {
    label: "Maior GLB individual",
    actual: largestGlb,
    limit: 2 * MB,
    format: "mb",
  },
  {
    label: "GLBs versionados",
    actual: glbSizes.length,
    limit: 8,
    format: "count",
  },
];

console.log("Orçamento de build e performance — Motor Aberto");
console.log(`     Chunks de conteúdo: ${contentJs.length} (${contentJs.join(", ")})`);
for (const check of checks) {
  const ok = check.actual <= check.limit;
  const prefix = ok ? "OK  " : "FAIL";
  console.log(
    `${prefix} ${check.label}: ${formatValue(check.actual, check.format)} / ${formatValue(check.limit, check.format)}`,
  );
  if (!ok) {
    errors.push(`${check.label} estourou o orçamento.`);
  }
}

for (const glb of glbSizes.sort((a, b) => b.size - a.size)) {
  console.log(`     ${glb.file}: ${(glb.size / MB).toFixed(2)} MB`);
}

if (errors.length > 0) {
  console.error("\nFalhas de orçamento/build:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("\nTodos os orçamentos e artefatos obrigatórios estão dentro do limite.");
