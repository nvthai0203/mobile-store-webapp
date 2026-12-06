
import { addToCart } from "../store/cart.js";
import { renderCart } from "./cartView.js";

export const renderProducts = (products) => {
    const productList = document.getElementById("product-list");

    productList.innerHTML = products.map((product) => {
        return `
            <div class="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition">
                <img
                    src="${product.img}"
                    alt="${product.name}"
                    class="w-full h-48 object-contain mb-4"
                />

                <h3 class="text-lg font-bold text-gray-800">
                    ${product.name}
                </h3>

                <p class="text-red-600 font-bold text-xl mt-2">
                    ${Number(product.price).toLocaleString("vi-VN")}đ
                </p>

                <p class="text-gray-500 text-sm mt-2">
                    ${product.screen}
                </p>

                <p class="text-gray-500 text-sm">
                    ${product.desc}
                </p>

                <button
                    data-product-id="${product.id}"
                    class="w-full bg-blue-600 text-white py-2 rounded-lg mt-4"
                >
                    Thêm vào giỏ hàng
                </button>
            </div>
        `;
    }).join("");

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
