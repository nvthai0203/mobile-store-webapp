
import { addToCart } from "../store/cart.js";
import { renderCart, bumpCartCount } from "./cartView.js";
import { showToast } from "./toast.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";
import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";
import { resolveImg } from "../../../shared/utils/image.js";

const ADD_BUTTON_LABEL = "Thêm vào giỏ hàng";
const ADDED_BUTTON_LABEL = "✓ Đã thêm";
const FEEDBACK_DURATION = 1500;

// Nút tạm chuyển sang "✓ Đã thêm" (màu xanh lá) rồi trở lại như cũ
const showAddedFeedback = (button) => {
    clearTimeout(Number(button.dataset.feedbackTimer));

    button.textContent = ADDED_BUTTON_LABEL;
    button.classList.replace("bg-blue-600", "bg-emerald-600");
    button.classList.replace("hover:bg-blue-700", "hover:bg-emerald-700");

    button.dataset.feedbackTimer = setTimeout(() => {
        button.textContent = ADD_BUTTON_LABEL;
        button.classList.replace("bg-emerald-600", "bg-blue-600");
        button.classList.replace("hover:bg-emerald-700", "hover:bg-blue-700");
    }, FEEDBACK_DURATION);
};

export const renderProducts = (products, emptyMessage = "Không có sản phẩm phù hợp.") => {
    const productList = document.getElementById("product-list");

    if (products.length === 0) {
        productList.innerHTML = `
            <p class="col-span-full rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
                ${escapeHtml(emptyMessage)}
            </p>
        `;
        return;
    }

    productList.innerHTML = products.map((product) => {
        return `
            <div class="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition">
                <img
                    src="${escapeHtml(resolveImg(product.img))}"
                    alt="${escapeHtml(product.name)}"
                    loading="lazy"
                    class="w-full h-48 object-contain mb-4"
                />

                <h3 class="text-lg font-bold text-gray-800">
                    ${escapeHtml(product.name)}
                </h3>

                <p class="text-red-600 font-bold text-xl mt-2">
                    ${formatVnd(product.price)}
                </p>

                <p class="text-gray-500 text-sm mt-2">
                    ${escapeHtml(product.screen)}
                </p>

                <p class="text-gray-500 text-sm">
                    ${escapeHtml(product.desc)}
                </p>

                <button
                    type="button"
                    data-product-id="${escapeHtml(product.id)}"
                    class="w-full rounded-lg bg-blue-600 py-2.5 mt-4 font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                    ${ADD_BUTTON_LABEL}
                </button>
            </div>
        `;
    }).join("");

    // Ảnh lỗi (link hỏng) thì thay bằng ảnh mặc định
    productList.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => {
            img.src = PLACEHOLDER_IMG;
        }, { once: true });
    });

    productList.onclick = (event) => {
        const button = event.target.closest("[data-product-id]");

        if (!button) return;

        const productId = button.dataset.productId;

        const product = products.find(
            (item) => String(item.id) === productId
        );

        if (product) {
            addToCart(product);
            renderCart();
            showAddedFeedback(button);
            bumpCartCount();
            showToast(`Đã thêm "${product.name}" vào giỏ hàng.`);
        }
    };
};
