
const FOCUSABLE_SELECTOR =
    "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

let previouslyFocused = null;

const getDrawer = () => document.getElementById("cart-drawer");

export const isCartDrawerOpen = () => getDrawer()?.dataset.open === "true";

// Esc để đóng, Tab chỉ di chuyển trong drawer
const handleKeydown = (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        closeCartDrawer();
        return;
    }

    if (event.key !== "Tab") return;

    const items = [...getDrawer().querySelectorAll(FOCUSABLE_SELECTOR)];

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

const setExpanded = (expanded) => {
    document.getElementById("btn-cart")
        ?.setAttribute("aria-expanded", String(expanded));
};

export const openCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer || isCartDrawerOpen()) return;

    previouslyFocused = document.activeElement;

    drawer.inert = false;
    drawer.dataset.open = "true";
    document.body.classList.add("overflow-hidden");
    document.addEventListener("keydown", handleKeydown);
    setExpanded(true);

    drawer.querySelector("[data-cart-initial-focus]")?.focus();
};

export const closeCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer || !isCartDrawerOpen()) return;

    drawer.dataset.open = "false";
    drawer.inert = true;
    document.body.classList.remove("overflow-hidden");
    document.removeEventListener("keydown", handleKeydown);
    setExpanded(false);

    const fallback = document.getElementById("btn-cart");
    const target = previouslyFocused?.isConnected ? previouslyFocused : fallback;

    target?.focus();
    previouslyFocused = null;
};

export const setupCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer) return;

    document.getElementById("btn-cart")
        ?.addEventListener("click", openCartDrawer);

    // Nút đóng, nền mờ và nút "Tiếp tục mua sắm"
    drawer.addEventListener("click", (event) => {
        if (event.target.closest("[data-cart-close]")) {
            closeCartDrawer();
        }
    });
};
