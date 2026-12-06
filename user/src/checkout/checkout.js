
import { getCartItems, getTotalPrice } from "../store/cart.js";

// Xử lý thanh toán
export const setupCheckout = () => {
    const btnCheckout = document.getElementById("checkout-btn");

    if (!btnCheckout) return;

    btnCheckout.addEventListener("click", () => {

        // Lấy danh sách sản phẩm trong giỏ hàng
        const cartItems = getCartItems();

        // Kiểm tra giỏ hàng
        if (cartItems.length === 0) {
            alert("Giỏ hàng đang trống!");
            return;
        }

        // Nhập thông tin khách hàng
        const customerName = prompt("Nhập họ tên:");

        if (!customerName || !customerName.trim()) {
            alert("Vui lòng nhập họ tên!");
            return;
        }

        // Nhập và kiểm tra số điện thoại
        const phoneRegex = /^(03|05|07|08|09)\d{8}$/;

        let phone = "";

        while (true) {
            const inputPhone = prompt("Nhập số điện thoại:");

            // Người dùng nhấn Cancel
            if (inputPhone === null) {
                return;
            }

            phone = inputPhone.trim();

            if (phoneRegex.test(phone)) {
                break;
            }

            alert("Số điện thoại không hợp lệ! Vui lòng nhập đủ 10 chữ số.");
        }

        // Nhập địa chỉ giao hàng
        const address = prompt("Nhập địa chỉ giao hàng:");

        if (!address || !address.trim()) {
            alert("Vui lòng nhập địa chỉ!");
            return;
        }

        // Tính tổng tiền
        const totalPrice = getTotalPrice();

        // Xác nhận đơn hàng
        const confirmed = confirm(
            `XÁC NHẬN ĐƠN HÀNG

Khách hàng: ${customerName.trim()}
Số điện thoại: ${phone}
Địa chỉ: ${address.trim()}

Tổng tiền: ${totalPrice.toLocaleString("vi-VN")} đ

Bạn có chắc chắn đặt hàng không?`
        );

        if (confirmed) {
            alert("Đặt hàng thành công!");

            // Xóa giỏ hàng trong LocalStorage
            localStorage.removeItem("PHONE_STORE_CART");

            // Tải lại trang
            location.reload();
        }
    });
};
