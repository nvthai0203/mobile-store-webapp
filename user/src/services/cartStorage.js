
const CART_KEY = "PHONE_STORE_CART";

// Lưu giỏ hàng vào LocalStorage
export const saveCart = (cartItems) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
};

// Xóa giỏ hàng khỏi LocalStorage
export const clearCartStorage = () => {
    localStorage.removeItem(CART_KEY);
};

// Lấy giỏ hàng từ LocalStorage
// Dữ liệu hỏng hoặc sai cấu trúc sẽ bị bỏ qua để không làm sập ứng dụng
export const loadCart = () => {
    try {
        const data = JSON.parse(localStorage.getItem(CART_KEY));

        if (!Array.isArray(data)) return [];

        return data
            .filter((item) => item && item.id !== undefined && item.id !== null)
            .map((item) => ({
                ...item,
                price: Number(item.price) || 0,
                quantity: Math.max(1, Math.floor(Number(item.quantity)) || 1),
            }));
    } catch (error) {
        console.error("Dữ liệu giỏ hàng bị lỗi, đã đặt lại giỏ hàng:", error);
        localStorage.removeItem(CART_KEY);
        return [];
    }
};
