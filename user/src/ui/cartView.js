
import {
    getCartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    getTotalPrice,
    getTotalQuantity
} from "../store/cart.js";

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

    // Kiểm tra giỏ hàng trống
    if (cartItems.length === 0) {
        cartBody.innerHTML = "";
        cartEmpty.hidden = false;
        cartTotal.innerText = "0 đ";
        return;
    }

    cartEmpty.hidden = true;

    // Hiển thị danh sách sản phẩm
    cartBody.innerHTML = cartItems.map((item) => {
        return `
            <tr>
                <td class="px-3 py-2">${item.name}</td>

                <td class="px-3 py-2">
                    ${Number(item.price).toLocaleString("vi-VN")} đ
                </td>

                <td class="px-3 py-2">
                    <div class="flex items-center gap-2">
                        <button
                            data-action="decrease"
                            data-id="${item.id}"
                            class="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg"
                        >
                            -
                        </button>

                        <span class="font-bold">
                            ${item.quantity}
                        </span>

                        <button
                            data-action="increase"
                            data-id="${item.id}"
                            class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                        >
                            +
                        </button>
                    </div>
                </td>

                <td class="px-3 py-2">
                    ${(item.price * item.quantity).toLocaleString("vi-VN")} đ
                </td>

                <td class="px-3 py-2">
                    <button
                        data-action="remove"
                        data-id="${item.id}"
                        class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg"
                    >
                        Xóa
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    // Cập nhật tổng tiền
    cartTotal.innerText =
        getTotalPrice().toLocaleString("vi-VN") + " đ";
    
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
