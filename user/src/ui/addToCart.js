
import { addToCart } from "../store/cart.js";
import { renderCart, bumpCartCount } from "./cartView.js";
import { showToast } from "./toast.js";

const ADDED_BUTTON_LABEL = "✓ Đã thêm";
const FEEDBACK_DURATION = 1500;

// Nút tạm chuyển sang "✓ Đã thêm" (màu xanh lá) rồi trở lại như cũ
const showAddedFeedback = (button) => {
    if (!button) return;

    if (!button.dataset.label) {
        button.dataset.label = button.textContent.trim();
    }

    clearTimeout(Number(button.dataset.feedbackTimer));

    button.textContent = ADDED_BUTTON_LABEL;
    button.classList.replace("bg-blue-600", "bg-emerald-600");
    button.classList.replace("hover:bg-blue-700", "hover:bg-emerald-700");

    button.dataset.feedbackTimer = setTimeout(() => {
        button.textContent = button.dataset.label;
        button.classList.replace("bg-emerald-600", "bg-blue-600");
        button.classList.replace("hover:bg-emerald-700", "hover:bg-blue-700");
    }, FEEDBACK_DURATION);
};

// Thêm sản phẩm vào giỏ kèm phản hồi: đổi trạng thái nút, nảy badge, hiện toast
export const addProductToCart = (product, button) => {
    addToCart(product);
    renderCart();
    showAddedFeedback(button);
    bumpCartCount();
    showToast(`Đã thêm "${product.name}" vào giỏ hàng.`);
};
