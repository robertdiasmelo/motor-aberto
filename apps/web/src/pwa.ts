export type PwaSnapshot = {
  offline: boolean;
  updateAvailable: boolean;
  installAvailable: boolean;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Listener = (snapshot: PwaSnapshot) => void;

let snapshot: PwaSnapshot = { offline: false, updateAvailable: false, installAvailable: false };
let started = false;
let registration: ServiceWorkerRegistration | null = null;
let installPromptEvent: BeforeInstallPromptEvent | null = null;
let applyingUpdate = false;
let reloading = false;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) {
    listener({ ...snapshot });
  }
}

function setSnapshot(patch: Partial<PwaSnapshot>): void {
  const next = { ...snapshot, ...patch };
  if (
    next.offline === snapshot.offline &&
    next.updateAvailable === snapshot.updateAvailable &&
    next.installAvailable === snapshot.installAvailable
  ) {
    return;
  }
  snapshot = next;
  emit();
}

export function getPwaSnapshot(): PwaSnapshot {
  return { ...snapshot };
}

export function subscribePwa(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...snapshot });
  return () => {
    listeners.delete(listener);
  };
}

function trackOnlineStatus(): void {
  if (typeof window === "undefined") {
    return;
  }
  setSnapshot({ offline: !navigator.onLine });
  window.addEventListener("online", () => setSnapshot({ offline: false }));
  window.addEventListener("offline", () => setSnapshot({ offline: true }));
}

async function registerServiceWorker(): Promise<void> {
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker) {
    return;
  }

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!applyingUpdate || reloading) {
      return;
    }
    reloading = true;
    window.location.reload();
  });

  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    registration = reg;
    if (reg.waiting && navigator.serviceWorker.controller) {
      setSnapshot({ updateAvailable: true });
    }
    reg.addEventListener("updatefound", () => {
      const installing = reg.installing;
      if (!installing) {
        return;
      }
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          setSnapshot({ updateAvailable: true });
        }
      });
    });
  } catch {
    // Sem service worker o app continua funcionando online normalmente.
  }
}

/** Inicializa status online/offline e, em produção, registra o service worker. */
export function initPwa(): void {
  if (started) {
    return;
  }
  started = true;
  trackOnlineStatus();
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPromptEvent = event as BeforeInstallPromptEvent;
    setSnapshot({ installAvailable: true });
  });
  window.addEventListener("appinstalled", () => {
    installPromptEvent = null;
    setSnapshot({ installAvailable: false });
  });
  if (import.meta.env.PROD) {
    void registerServiceWorker();
  }
}

/** Aplica uma atualização pendente do service worker; a página recarrega ao assumir. */
export function applyPwaUpdate(): void {
  if (registration?.waiting) {
    applyingUpdate = true;
    registration.waiting.postMessage({ type: "SKIP_WAITING" });
  }
}

/** Abre o convite nativo de instalação do PWA quando o navegador permitir. */
export async function promptPwaInstall(): Promise<void> {
  const event = installPromptEvent;
  installPromptEvent = null;
  setSnapshot({ installAvailable: false });
  if (!event) {
    return;
  }
  await event.prompt();
  await event.userChoice?.catch(() => undefined);
}

/** Dispensa o convite de instalação nesta sessão. */
export function dismissPwaInstall(): void {
  installPromptEvent = null;
  setSnapshot({ installAvailable: false });
}
