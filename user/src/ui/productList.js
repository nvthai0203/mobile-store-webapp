
import { addToCart } from "../store/cart.js";
import { renderCart } from "./cartView.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";
import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";

// Chỉ dùng URL http/https, còn lại hiển thị ảnh mặc định
const resolveImg = (img) => {
    const url = String(img || "").trim();

    return /^https?:\/\//i.test(url) ? url : PLACEHOLDER_IMG;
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
                    class="w-full bg-blue-600 text-white py-2 rounded-lg mt-4"
                >
                    Thêm vào giỏ hàng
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
        }
    };
};
