
import { createFocusTrap } from "./focusTrap.js";
import { addProductToCart } from "./addToCart.js";
import { formatVnd } from "../../../shared/utils/format.js";
import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";
import { resolveImg } from "../../../shared/utils/image.js";

const BRAND_LABELS = {
    samsung: "Samsung",
    iphone: "iPhone",
};

let currentProduct = null;
let focusTrap = null;

const getModal = () => document.getElementById("product-modal");

const setText = (id, value) => {
    document.getElementById(id).textContent = value || "—";
};

const closeProductDetail = () => {
    const modal = getModal();

    if (!modal || modal.classList.contains("hidden")) return;

    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
    currentProduct = null;

    focusTrap.deactivate();
};

// Hiển thị modal chi tiết sản phẩm (dữ liệu gán bằng textContent nên an toàn với XSS)
export const openProductDetail = (product) => {
    const modal = getModal();

    if (!modal) return;

    currentProduct = product;

    const img = document.getElementById("product-modal-img");
    img.onerror = () => {
        img.onerror = null;
        img.src = PLACEHOLDER_IMG;
    };
    img.src = resolveImg(product.img);
    img.alt = product.name || "";

    const type = String(product.type || "").trim().toLowerCase();

    setText("product-modal-type", BRAND_LABELS[type] || product.type);
    setText("product-modal-title", product.name);
    setText("product-modal-price", formatVnd(product.price));
    setText("product-modal-screen", product.screen);
    setText("product-modal-back-camera", product.backCamera);
    setText("product-modal-front-camera", product.frontCamera);
    setText("product-modal-desc", product.desc);

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");

    focusTrap.activate(modal.querySelector("[data-product-close]"));
};

export const setupProductDetail = () => {
    const modal = getModal();

    if (!modal) return;

    focusTrap = createFocusTrap(modal, { onEscape: closeProductDetail });

    modal.addEventListener("click", (event) => {
        // Bấm nút đóng hoặc nền mờ bên ngoài
        if (event.target === modal || event.target.closest("[data-product-close]")) {
            closeProductDetail();
        }
    });

    document.getElementById("product-modal-add").addEventListener("click", (event) => {
        if (currentProduct) {
            addProductToCart(currentProduct, event.currentTarget);
        }
    });
};
