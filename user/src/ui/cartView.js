
import {
    getCartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    getTotalPrice,
    getTotalQuantity
} from "../store/cart.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";

// Hiển thị giỏ hàng
export const renderCart = () => {
    const cartBody = document.getElementById("cart-body");
    const cartEmpty = document.getElementById("cart-empty");
    const cartTotal = document.getElementById("cart-total");

    const cartItems = getCartItems();

    // Cập nhật số lượng sản phẩm trên nút Giỏ hàng
    const cartCount = document.getElementById("cart-count");

    if (cartCount) {
        cartCount.innerText = getTotalQuantity();
    }

    // Không cho thanh toán khi giỏ hàng trống
    const checkoutBtn = document.getElementById("checkout-btn");

    if (checkoutBtn) {
        checkoutBtn.disabled = cartItems.length === 0;
    }

    // Kiểm tra giỏ hàng trống
    if (cartItems.length === 0) {
        cartBody.innerHTML = "";
        cartEmpty.hidden = false;
        cartTotal.innerText = formatVnd(0);
        return;
    }

    cartEmpty.hidden = true;

    // Hiển thị danh sách sản phẩm
    cartBody.innerHTML = cartItems.map((item) => {
        const safeId = escapeHtml(item.id);
        const safeName = escapeHtml(item.name);

        return `
            <tr>
                <td class="px-3 py-2">${safeName}</td>

                <td class="px-3 py-2">
                    ${formatVnd(item.price)}
                </td>

                <td class="px-3 py-2">
                    <div class="flex items-center gap-2">
                        <button
                            type="button"
                            data-action="decrease"
                            data-id="${safeId}"
                            aria-label="Giảm số lượng ${safeName}"
                            class="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg"
                        >
                            -
                        </button>

                        <span class="font-bold">
                            ${Number(item.quantity)}
                        </span>

                        <button
                            type="button"
                            data-action="increase"
                            data-id="${safeId}"
                            aria-label="Tăng số lượng ${safeName}"
                            class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                        >
                            +
                        </button>
                    </div>
                </td>

                <td class="px-3 py-2">
                    ${formatVnd(item.price * item.quantity)}
                </td>

                <td class="px-3 py-2">
                    <button
                        type="button"
                        data-action="remove"
                        data-id="${safeId}"
                        aria-label="Xóa ${safeName} khỏi giỏ hàng"
                        class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg"
                    >
                        Xóa
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    // Cập nhật tổng tiền
    cartTotal.innerText = formatVnd(getTotalPrice());

    // Xử lý sự kiện các nút trong giỏ hàng
    cartBody.onclick = (event) => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const productId = button.dataset.id;
        const action = button.dataset.action;

        if (action === "increase") {
            increaseQuantity(productId);
        } else if (action === "decrease") {
            decreaseQuantity(productId);
        } else if (action === "remove") {
            removeFromCart(productId);
        }

        renderCart();
    };
};
