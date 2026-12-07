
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
import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";
import { resolveImg } from "../../../shared/utils/image.js";

const STEPPER_BTN_CLASS =
    "flex h-11 w-11 items-center justify-center text-lg font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500";

const renderCartItem = (item) => {
    const safeId = escapeHtml(item.id);
    const safeName = escapeHtml(item.name);

    return `
        <li class="flex gap-3 py-4">
            <img
                src="${escapeHtml(resolveImg(item.img))}"
                alt=""
                loading="lazy"
                class="h-20 w-20 flex-none rounded-lg bg-slate-50 object-contain p-1"
            />

            <div class="flex min-w-0 flex-1 flex-col">
                <div class="flex items-start justify-between gap-2">
                    <p class="line-clamp-2 text-sm font-medium text-slate-900">
                        ${safeName}
                    </p>

                    <button
                        type="button"
                        data-action="remove"
                        data-id="${safeId}"
                        aria-label="Xóa ${safeName} khỏi giỏ hàng"
                        class="-mr-2 -mt-2 flex h-11 w-11 flex-none items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>

                <p class="whitespace-nowrap text-sm text-slate-500">${formatVnd(item.price)}</p>

                <div class="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <div class="flex items-center overflow-hidden rounded-lg border border-slate-300">
                        <button
                            type="button"
                            data-action="decrease"
                            data-id="${safeId}"
                            aria-label="Giảm số lượng ${safeName}"
                            class="${STEPPER_BTN_CLASS}"
                        >
                            −
                        </button>

                        <span class="w-10 text-center font-semibold">
                            ${Number(item.quantity)}
                        </span>

                        <button
                            type="button"
                            data-action="increase"
                            data-id="${safeId}"
                            aria-label="Tăng số lượng ${safeName}"
                            class="${STEPPER_BTN_CLASS}"
                        >
                            +
                        </button>
                    </div>

                    <p class="ml-auto whitespace-nowrap font-semibold text-slate-900">
                        ${formatVnd(item.price * item.quantity)}
                    </p>
                </div>
            </div>
        </li>
    `;
};

// Sau khi vẽ lại, đưa focus về đúng nút vừa bấm (hoặc nút gần nhất) cho người dùng bàn phím
const restoreFocus = (action, productId) => {
    const cartList = document.getElementById("cart-list");
    const sameButton = cartList.querySelector(
        `[data-action="${action}"][data-id="${CSS.escape(productId)}"]`
    );
    const fallback = cartList.querySelector("button[data-action]")
        || document.querySelector("#cart-empty [data-cart-close]");

    (sameButton || fallback)?.focus();
};

// Hiển thị giỏ hàng
export const renderCart = () => {
    const cartList = document.getElementById("cart-list");
    const cartEmpty = document.getElementById("cart-empty");
    const cartFooter = document.getElementById("cart-footer");
    const cartTotal = document.getElementById("cart-total");
    const cartTitleCount = document.getElementById("cart-title-count");

    const cartItems = getCartItems();
    const totalQuantity = getTotalQuantity();
    const isEmpty = cartItems.length === 0;

    // Cập nhật số lượng sản phẩm trên nút Giỏ hàng
    const cartCount = document.getElementById("cart-count");

    if (cartCount) {
        cartCount.innerText = totalQuantity;
    }

    if (cartTitleCount) {
        cartTitleCount.textContent = isEmpty ? "" : `(${totalQuantity})`;
    }

    // Không cho thanh toán khi giỏ hàng trống
    const checkoutBtn = document.getElementById("checkout-btn");

    if (checkoutBtn) {
        checkoutBtn.disabled = isEmpty;
    }

    cartEmpty.classList.toggle("hidden", !isEmpty);
    cartFooter.classList.toggle("hidden", isEmpty);
    cartList.innerHTML = cartItems.map(renderCartItem).join("");
    cartTotal.textContent = formatVnd(getTotalPrice());

    // Ảnh lỗi (link hỏng) thì thay bằng ảnh mặc định
    cartList.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => {
            img.src = PLACEHOLDER_IMG;
        }, { once: true });
    });

    // Xử lý sự kiện các nút trong giỏ hàng
    cartList.onclick = (event) => {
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
        restoreFocus(action, productId);
    };
};

// Hiệu ứng "nảy" số lượng trên nút Giỏ hàng khi vừa thêm sản phẩm
export const bumpCartCount = () => {
    const cartCount = document.getElementById("cart-count");

    if (!cartCount) return;

    cartCount.classList.remove("cart-bump");
    // Đọc offsetWidth để trình duyệt chạy lại animation
    void cartCount.offsetWidth;
    cartCount.classList.add("cart-bump");
};
