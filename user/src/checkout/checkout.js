
import {
    clearCart,
    getCartItems,
    getTotalPrice,
    getTotalQuantity
} from "../store/cart.js";
import { renderCart } from "../ui/cartView.js";
import { closeCartDrawer } from "../ui/cartDrawer.js";
import { showToast } from "../ui/toast.js";
import { formatVnd } from "../../../shared/utils/format.js";

// Số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09
const PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

const FOCUSABLE_SELECTOR =
    "button:not([disabled]), input:not([disabled]), textarea:not([disabled])";

let previouslyFocused = null;

const getModal = () => document.getElementById("checkout-modal");

const getForm = () => document.getElementById("checkout-form");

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

// Esc để đóng, Tab chỉ di chuyển trong modal
const handleKeydown = (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        closeCheckout();
        return;
    }

    if (event.key !== "Tab") return;

    const items = [...getModal().querySelectorAll(FOCUSABLE_SELECTOR)];

    if (items.length === 0) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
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

    showErrors(form, {});

    document.getElementById("checkout-quantity").textContent =
        getTotalQuantity();
    document.getElementById("checkout-total").textContent =
        formatVnd(getTotalPrice());

    previouslyFocused = document.activeElement;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.addEventListener("keydown", handleKeydown);

    form.elements.namedItem("customerName").focus();
};

const closeCheckout = () => {
    const modal = getModal();

    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.removeEventListener("keydown", handleKeydown);

    if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
    }

    previouslyFocused = null;
};

// Xử lý thanh toán
export const setupCheckout = () => {
    const btnCheckout = document.getElementById("checkout-btn");
    const modal = getModal();
    const form = getForm();

    if (!btnCheckout || !modal || !form) return;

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

        if (getCartItems().length === 0) {
            closeCheckout();
            showToast("Giỏ hàng đang trống!", "error");
            return;
        }

        clearCart();
        renderCart();
        form.reset();
        closeCheckout();

        showToast(`Đặt hàng thành công! Cảm ơn ${values.customerName}.`);
    });
};
