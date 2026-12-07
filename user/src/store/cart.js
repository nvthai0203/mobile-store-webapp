
import { CartItem } from "../models/CartItem.js";
import { saveCart, loadCart, clearCartStorage } from "../services/cartStorage.js";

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
};

export const increaseQuantity = (productId) => {
    const existingItem = cartItems.find((item) => {
        return String(item.id) === String(productId);
    });

    if (existingItem) {
        existingItem.quantity++;
    }

    saveCart(cartItems);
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
};

export const removeFromCart = (productId) => {
    cartItems = cartItems.filter((item) => {
        return String(item.id) !== String(productId);
    });

    saveCart(cartItems);
};

export const clearCart = () => {
    cartItems = [];

    clearCartStorage();
};

// Đưa sản phẩm vừa xóa trở lại đúng vị trí cũ (dùng cho "Hoàn tác").
// Nếu trong lúc đó khách đã thêm lại sản phẩm này thì cộng dồn số lượng.
export const restoreCartItem = (item, index) => {
    const existingItem = cartItems.find((cartItem) => {
        return String(cartItem.id) === String(item.id);
    });

    if (existingItem) {
        existingItem.quantity += item.quantity;
    } else {
        cartItems.splice(Math.min(index, cartItems.length), 0, { ...item });
    }

    saveCart(cartItems);
};

// Đồng bộ giỏ hàng với dữ liệu sản phẩm mới nhất từ API:
// cập nhật tên/giá/ảnh và bỏ các sản phẩm không còn tồn tại
export const syncCartWithProducts = (products) => {
    const productMap = new Map(
        products.map((product) => [String(product.id), product])
    );
    const removedNames = [];
    let hasPriceChange = false;

    cartItems = cartItems.filter((item) => {
        const product = productMap.get(String(item.id));

        if (!product) {
            removedNames.push(item.name);
            return false;
        }

        const latestPrice = Number(product.price) || 0;

        if (latestPrice !== Number(item.price)) {
            hasPriceChange = true;
        }

        item.name = product.name;
        item.price = latestPrice;
        item.img = product.img;

        return true;
    });

    saveCart(cartItems);

    return { removedNames, hasPriceChange };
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
