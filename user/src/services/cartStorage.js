
const CART_KEY = "PHONE_STORE_CART";

// Lưu giỏ hàng vào LocalStorage
export const saveCart = (cartItems) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
};

// Lấy giỏ hàng từ LocalStorage
export const loadCart = () => {
    const data = localStorage.getItem(CART_KEY);

    return data ? JSON.parse(data) : [];
};
