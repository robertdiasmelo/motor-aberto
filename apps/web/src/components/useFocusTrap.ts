import { type RefObject, useEffect } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function focusableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => !element.hasAttribute("hidden") && element.offsetParent !== null,
  );
}

/**
 * Prende o foco dentro de um diálogo modal, foca o primeiro controle ao abrir
 * e devolve o foco para o elemento que abriu o diálogo ao fechar.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const container = ref.current;
    if (!container) {
      return;
    }

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const initial = focusableIn(container)[0] ?? container;
    initial.focus();

    // Torna o restante da página inerte enquanto o diálogo modal está aberto:
    // leitores de tela e teclado ficam restritos ao diálogo (o backdrop fica de
    // fora para continuar fechando ao clique).
    const parent = container.parentElement;
    const backdrop = container.previousElementSibling;
    const inerted: HTMLElement[] = [];
    if (parent) {
      for (const child of Array.from(parent.children)) {
        if (!(child instanceof HTMLElement) || child === container || child === backdrop) {
          continue;
        }
        if (child.hasAttribute("inert")) {
          continue;
        }
        child.setAttribute("inert", "");
        child.setAttribute("aria-hidden", "true");
        inerted.push(child);
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }

      const items = focusableIn(container);
      if (items.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        return;
      }

      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      for (const element of inerted) {
        element.removeAttribute("inert");
        element.removeAttribute("aria-hidden");
      }
      previous?.focus();
    };
  }, [ref]);
}
