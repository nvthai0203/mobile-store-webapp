
import {
    clearCart,
    getCartItems,
    getTotalPrice,
    getTotalQuantity
} from "../store/cart.js";
import { renderCart, dismissCartUndo } from "../ui/cartView.js";
import { closeCartDrawer } from "../ui/cartDrawer.js";
import { createFocusTrap } from "../ui/focusTrap.js";
import { showToast } from "../ui/toast.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";

// Số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09
const PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

const FORM_TITLE = "Thông tin đặt hàng";
const SUCCESS_TITLE = "Đặt hàng thành công";

let focusTrap = null;

const getModal = () => document.getElementById("checkout-modal");

const getForm = () => document.getElementById("checkout-form");

const getSuccessView = () => document.getElementById("checkout-success");

// Đọc dữ liệu form; số điện thoại bỏ khoảng trắng, dấu chấm, gạch ngang
const readCheckoutForm = (form) => {
    return {
        customerName: form.elements.namedItem("customerName").value.trim(),
        phone: form.elements.namedItem("phone").value.replace(/[\s.-]/g, ""),
        address: form.elements.namedItem("address").value.trim(),
    };
};

const validateCheckout = ({ customerName, phone, address }) => {
    const errors = {};

    if (!customerName) {
        errors.customerName = "Vui lòng nhập họ tên.";
    }

    if (!PHONE_REGEX.test(phone)) {
        errors.phone =
            "Số điện thoại gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.";
    }

    if (!address) {
        errors.address = "Vui lòng nhập địa chỉ giao hàng.";
    }

    return errors;
};

const showErrors = (form, errors) => {
    form.querySelectorAll("[data-error-for]").forEach((el) => {
        const field = el.dataset.errorFor;
        const message = errors[field] || "";
        const input = form.elements.namedItem(field);

        el.textContent = message;
        el.classList.toggle("hidden", !message);

        if (input) {
            input.setAttribute("aria-invalid", message ? "true" : "false");
        }
    });
};

// Chuyển giữa màn hình nhập thông tin và màn hình xác nhận đơn hàng
const showView = (view) => {
    const isSuccess = view === "success";

    getForm().classList.toggle("hidden", isSuccess);
    getSuccessView().classList.toggle("hidden", !isSuccess);
    document.getElementById("checkout-title").textContent =
        isSuccess ? SUCCESS_TITLE : FORM_TITLE;
};

const createOrderId = () => `DH${Date.now().toString(36).toUpperCase()}`;

const renderOrderSummary = ({ customerName, phone, address }, items, totalPrice) => {
    document.getElementById("success-name").textContent = customerName;
    document.getElementById("success-order-id").textContent = createOrderId();
    document.getElementById("success-customer").textContent = customerName;
    document.getElementById("success-phone").textContent = phone;
    document.getElementById("success-address").textContent = address;
    document.getElementById("success-total").textContent = formatVnd(totalPrice);

    document.getElementById("success-items").innerHTML = items.map((item) => `
        <li class="flex items-start justify-between gap-3 py-2">
            <span class="min-w-0 text-slate-700">
                ${escapeHtml(item.name)}
                <span class="whitespace-nowrap text-slate-500">× ${Number(item.quantity)}</span>
            </span>
            <span class="whitespace-nowrap font-medium text-slate-900">
                ${formatVnd(item.price * item.quantity)}
            </span>
        </li>
    `).join("");
};

const openCheckout = () => {
    if (getCartItems().length === 0) {
        showToast("Giỏ hàng đang trống!", "error");
        return;
    }

    const modal = getModal();
    const form = getForm();

    // Đóng drawer giỏ hàng trước (focus trả về nút Giỏ hàng trên header),
    // để khi đóng modal thanh toán focus quay về đúng chỗ
    closeCartDrawer();

    showView("form");
    showErrors(form, {});

    document.getElementById("checkout-quantity").textContent =
        getTotalQuantity();
    document.getElementById("checkout-total").textContent =
        formatVnd(getTotalPrice());

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");

    focusTrap.activate(form.elements.namedItem("customerName"));
};

const closeCheckout = () => {
    const modal = getModal();

    if (modal.classList.contains("hidden")) return;

    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");

    focusTrap.deactivate({ fallbackFocus: document.getElementById("btn-cart") });
};

// Xử lý thanh toán
export const setupCheckout = () => {
    const btnCheckout = document.getElementById("checkout-btn");
    const modal = getModal();
    const form = getForm();

    if (!btnCheckout || !modal || !form) return;

    focusTrap = createFocusTrap(modal, { onEscape: closeCheckout });

    btnCheckout.addEventListener("click", openCheckout);

    modal.querySelectorAll("[data-checkout-close]").forEach((button) => {
        button.addEventListener("click", closeCheckout);
    });

    // Bấm ra ngoài khung modal để đóng
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeCheckout();
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const values = readCheckoutForm(form);
        const errors = validateCheckout(values);

        showErrors(form, errors);

        const firstInvalidField = Object.keys(errors)[0];

        if (firstInvalidField) {
            form.elements.namedItem(firstInvalidField).focus();
            return;
        }

        const items = getCartItems().map((item) => ({ ...item }));

        if (items.length === 0) {
            closeCheckout();
            showToast("Giỏ hàng đang trống!", "error");
            return;
        }

        renderOrderSummary(values, items, getTotalPrice());

        clearCart();
        dismissCartUndo();
        renderCart();
        form.reset();

        showView("success");
        modal.querySelector("[data-success-focus]").focus();
    });
};
