
const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
].join(", ");

// Giữ focus trong một hộp thoại (modal / drawer): Esc để đóng, Tab không thoát ra ngoài,
// khi đóng thì trả focus về phần tử đã mở hộp thoại
export const createFocusTrap = (container, { onEscape } = {}) => {
    let previouslyFocused = null;

    const handleKeydown = (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            onEscape?.();
            return;
        }

        if (event.key !== "Tab") return;

        const items = [...container.querySelectorAll(FOCUSABLE_SELECTOR)]
            .filter((el) => el.offsetParent !== null);

        if (items.length === 0) return;

        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return {
        activate(initialFocus) {
            previouslyFocused = document.activeElement;
            document.addEventListener("keydown", handleKeydown);
            initialFocus?.focus();
        },

        deactivate({ fallbackFocus } = {}) {
            document.removeEventListener("keydown", handleKeydown);

            const target = previouslyFocused?.isConnected
                ? previouslyFocused
                : fallbackFocus;

            target?.focus();
            previouslyFocused = null;
        },
    };
};
