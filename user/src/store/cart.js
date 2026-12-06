
import { CartItem } from "../models/CartItem.js";
import { saveCart, loadCart } from "../services/cartStorage.js";

let cartItems = loadCart();

export const addToCart = (product) => {
    // Tìm sản phẩm đã tồn tại trong giỏ hàng
    const existingItem = cartItems.find((item) => {
        return String(item.id) === String(product.id);
    });

    if (existingItem) {
        // Nếu đã tồn tại thì tăng số lượng
        existingItem.quantity++;
    } else {
        // Nếu chưa tồn tại thì thêm mới
        const newItem = new CartItem(product);
        cartItems.push(newItem);
    }

    saveCart(cartItems);

    console.log("Giỏ hàng:", cartItems);
};

export const increaseQuantity = (productId) => {
    const existingItem = cartItems.find((item) => {
        return String(item.id) === String(productId);
    });

    if (existingItem) {
        existingItem.quantity++;
    }

    saveCart(cartItems);

    console.log("Giỏ hàng:", cartItems);
};

export const decreaseQuantity = (productId) => {
    const existingItem = cartItems.find((item) => {
        return String(item.id) === String(productId);
    });

    if (existingItem) {
        existingItem.quantity--;

        if (existingItem.quantity <= 0) {
            cartItems = cartItems.filter((item) => {
                return String(item.id) !== String(productId);
            });
        }
    }

    saveCart(cartItems);

    console.log("Giỏ hàng:", cartItems);
};

export const removeFromCart = (productId) => {
    cartItems = cartItems.filter((item) => {
        return String(item.id) !== String(productId);
    });

    saveCart(cartItems);

    console.log("Giỏ hàng:", cartItems);
};

export const getCartItems = () => {
    return cartItems;
};

export const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);
};
// Tính tổng số lượng sản phẩm trong giỏ hàng
export const getTotalQuantity = () => {
    return cartItems.reduce((total, item) => {
        return total + item.quantity;
    }, 0);
};
