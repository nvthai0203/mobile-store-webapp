
import { createFocusTrap } from "./focusTrap.js";
import { cartIcon } from "./icons.js";

let focusTrap = null;

const getDrawer = () => document.getElementById("cart-drawer");

export const isCartDrawerOpen = () => getDrawer()?.dataset.open === "true";

const setExpanded = (expanded) => {
    document.getElementById("btn-cart")
        ?.setAttribute("aria-expanded", String(expanded));
};

export const openCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer || isCartDrawerOpen()) return;

    drawer.inert = false;
    drawer.dataset.open = "true";
    document.body.classList.add("overflow-hidden");
    setExpanded(true);

    focusTrap.activate(drawer.querySelector("[data-cart-initial-focus]"));
};

export const closeCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer || !isCartDrawerOpen()) return;

    drawer.dataset.open = "false";
    drawer.inert = true;
    document.body.classList.remove("overflow-hidden");
    setExpanded(false);

    focusTrap.deactivate({ fallbackFocus: document.getElementById("btn-cart") });
};

export const setupCartDrawer = () => {
    const drawer = getDrawer();

    if (!drawer) return;

    focusTrap = createFocusTrap(drawer, { onEscape: closeCartDrawer });

    const emptyIcon = drawer.querySelector("[data-cart-empty-icon]");

    if (emptyIcon) {
        emptyIcon.innerHTML = cartIcon("h-14 w-14");
    }

    document.getElementById("btn-cart")
        ?.addEventListener("click", openCartDrawer);

    // Nút đóng, nền mờ và nút "Tiếp tục mua sắm"
    drawer.addEventListener("click", (event) => {
        if (event.target.closest("[data-cart-close]")) {
            closeCartDrawer();
        }
    });
};
