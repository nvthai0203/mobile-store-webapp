
import {
    getCartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    restoreCartItem,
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

    (sameButton || getFallbackFocus())?.focus();
};

const getFallbackFocus = () => {
    return document.querySelector("#cart-list button[data-action]")
        || document.querySelector("#cart-empty [data-cart-close]");
};

// ---- Hoàn tác khi xóa sản phẩm khỏi giỏ ----

const UNDO_DURATION = 6000;

// { item, index, timer } của sản phẩm vừa bị xóa
let pendingUndo = null;

const startUndoTimer = () => {
    clearTimeout(pendingUndo.timer);
    pendingUndo.timer = setTimeout(dismissCartUndo, UNDO_DURATION);
};

const pauseUndoTimer = () => {
    if (pendingUndo) clearTimeout(pendingUndo.timer);
};

const resumeUndoTimer = (event) => {
    const undoBox = document.getElementById("cart-undo");

    // Chỉ chạy lại khi focus / chuột đã rời hẳn khỏi thanh hoàn tác
    if (!pendingUndo || undoBox.contains(event.relatedTarget)) return;

    startUndoTimer();
};

const renderUndo = () => {
    const undoBox = document.getElementById("cart-undo");

    if (!undoBox) return;

    if (!pendingUndo) {
        undoBox.innerHTML = "";
        return;
    }

    undoBox.innerHTML = `
        <div class="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-1 sm:px-6">
            <p class="min-w-0 truncate text-sm text-slate-700">
                Đã xóa
                <span class="font-medium text-slate-900">${escapeHtml(pendingUndo.item.name)}</span>
            </p>
            <button
                type="button"
                data-undo
                class="h-11 flex-none rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
                Hoàn tác
            </button>
        </div>
    `;
};

// Ẩn thanh hoàn tác (hết giờ, hoặc khi đã đặt hàng xong)
export const dismissCartUndo = () => {
    if (!pendingUndo) return;

    const hadFocus = document.getElementById("cart-undo")
        ?.contains(document.activeElement);

    clearTimeout(pendingUndo.timer);
    pendingUndo = null;
    renderUndo();

    if (hadFocus) getFallbackFocus()?.focus();
};

const showUndo = (item, index) => {
    if (pendingUndo) clearTimeout(pendingUndo.timer);

    pendingUndo = { item, index, timer: null };
    startUndoTimer();
};

const undoRemove = () => {
    if (!pendingUndo) return;

    const { item, index, timer } = pendingUndo;

    clearTimeout(timer);
    pendingUndo = null;

    restoreCartItem(item, index);
    renderCart();
    restoreFocus("remove", String(item.id));
};

export const setupCartUndo = () => {
    const undoBox = document.getElementById("cart-undo");

    if (!undoBox) return;

    undoBox.addEventListener("click", (event) => {
        if (event.target.closest("[data-undo]")) undoRemove();
    });

    // Tạm dừng đếm giờ khi khách đang trỏ chuột / focus vào thanh hoàn tác
    undoBox.addEventListener("mouseenter", pauseUndoTimer);
    undoBox.addEventListener("focusin", pauseUndoTimer);
    undoBox.addEventListener("mouseleave", resumeUndoTimer);
    undoBox.addEventListener("focusout", resumeUndoTimer);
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
    renderUndo();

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

        // Lưu lại sản phẩm trước khi thao tác để có thể hoàn tác nếu nó bị xóa
        const itemsBefore = getCartItems();
        const index = itemsBefore.findIndex((item) => String(item.id) === productId);
        const snapshot = index >= 0 ? { ...itemsBefore[index] } : null;

        if (action === "increase") {
            increaseQuantity(productId);
        } else if (action === "decrease") {
            decreaseQuantity(productId);
        } else if (action === "remove") {
            removeFromCart(productId);
        }

        // Bấm "Xóa", hoặc "−" khi số lượng đang là 1, đều xóa sản phẩm khỏi giỏ
        const wasRemoved = snapshot
            && !getCartItems().some((item) => String(item.id) === productId);

        if (wasRemoved) {
            showUndo(snapshot, index);
            renderCart();
            document.querySelector("#cart-undo [data-undo]")?.focus();
            return;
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
