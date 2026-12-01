const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

/** @type {HTMLElement | null} */
let activeModal = null;
/** @type {HTMLElement | null} */
let previouslyFocused = null;
/** @type {((event: KeyboardEvent) => void) | null} */
let keydownHandler = null;

function getFocusableElements(modal) {
  return Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => el instanceof HTMLElement && !el.hasAttribute("disabled")
  );
}

/**
 * @param {HTMLElement} modal
 * @param {{ onEscape?: () => void }} [options]
 */
export function trapFocus(modal, options = {}) {
  releaseFocus();

  previouslyFocused =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  activeModal = modal;

  const focusables = getFocusableElements(modal);
  const initial = focusables[0] || modal;
  window.setTimeout(() => initial.focus(), 0);

  keydownHandler = (event) => {
    if (!activeModal) return;

    if (event.key === "Escape") {
      event.preventDefault();
      options.onEscape?.();
      return;
    }

    if (event.key !== "Tab") return;

    const items = getFocusableElements(activeModal);
    if (!items.length) {
      event.preventDefault();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;

    if (event.shiftKey) {
      if (current === first || !activeModal.contains(current)) {
        event.preventDefault();
        last.focus();
      }
      return;
    }

    if (current === last || !activeModal.contains(current)) {
      event.preventDefault();
      first.focus();
    }
  };

  document.addEventListener("keydown", keydownHandler);
}

export function releaseFocus() {
  if (keydownHandler) {
    document.removeEventListener("keydown", keydownHandler);
    keydownHandler = null;
  }

  activeModal = null;

  if (previouslyFocused && typeof previouslyFocused.focus === "function") {
    previouslyFocused.focus();
  }
  previouslyFocused = null;
}
