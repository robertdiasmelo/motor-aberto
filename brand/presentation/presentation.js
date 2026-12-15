const stage = document.querySelector("[data-logo-stage]");
const stageImage = stage?.querySelector(".logo-horizontal-img");
const stageLabel = stage?.querySelector("[data-stage-label]");
const stageDownload = stage?.querySelector("[data-stage-download]");
const stageButtons = [...document.querySelectorAll("[data-set-logo-theme]")];
const toast = document.querySelector(".copy-toast");

const LOGO_ASSETS = {
  dark: {
    src: "../assets/logo-horizontal-dark.svg",
    alt: "Lockup horizontal Motor Aberto em fundo escuro",
  },
  light: {
    src: "../assets/logo-horizontal-light.svg",
    alt: "Lockup horizontal Motor Aberto em fundo de papel",
  },
};

function setLogoTheme(theme) {
  if (!stage || !stageImage) {
    return;
  }

  const asset = LOGO_ASSETS[theme] ?? LOGO_ASSETS.dark;
  stage.classList.toggle("logo-stage--dark", theme === "dark");
  stage.classList.toggle("logo-stage--light", theme !== "dark");
  stageImage.setAttribute("src", asset.src);
  stageImage.setAttribute("alt", asset.alt);
  stageLabel?.replaceChildren(
    theme === "dark" ? "LOCKUP HORIZONTAL · TEMA ESCURO" : "LOCKUP HORIZONTAL · TEMA PAPEL",
  );
  stageDownload?.setAttribute("href", asset.src);
  stageDownload?.replaceChildren(theme === "dark" ? "Baixar SVG escuro ↗" : "Baixar SVG papel ↗");

  for (const button of stageButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.getAttribute("data-set-logo-theme") === theme),
    );
  }
}

for (const button of stageButtons) {
  button.addEventListener("click", () => {
    setLogoTheme(button.getAttribute("data-set-logo-theme") ?? "dark");
  });
}

let toastTimer = 0;

function showToast(message) {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 1800);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  }
}

for (const swatch of document.querySelectorAll("[data-hex]")) {
  swatch.addEventListener("click", async () => {
    const hex = swatch.getAttribute("data-hex") ?? "";
    const copied = await copyText(hex);
    showToast(copied ? `Copiado: ${hex}` : `Token: ${hex}`);
  });
}
