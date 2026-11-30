import { CartItem } from "../models/CartItem.js";
import {
  clearCartStorage,
  loadCart,
  saveCart,
} from "../services/cartStorage.js";

/** @type {CartItem[]} */
export let cart = [];

export function initCart() {
  cart = loadCart().map(
    (item) =>
      new CartItem({
        id: item.id,
        name: item.name,
        price: item.price,
        img: item.img,
        type: item.type,
        quantity: item.quantity,
      })
  );
}

function persist() {
  saveCart(cart);
}

export function addToCart(product) {
  const existing = cart.find((item) => String(item.id) === String(product.id));
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push(CartItem.fromProduct(product, 1));
  }
  persist();
}

export function increaseQty(id) {
  const item = cart.find((entry) => String(entry.id) === String(id));
  if (!item) return;
  item.quantity += 1;
  persist();
}

export function decreaseQty(id) {
  const item = cart.find((entry) => String(entry.id) === String(id));
  if (!item) return;
  if (item.quantity <= 1) {
    removeFromCart(id);
    return;
  }
  item.quantity -= 1;
  persist();
}

export function removeFromCart(id) {
  cart = cart.filter((entry) => String(entry.id) !== String(id));
  persist();
}

export function clearCart() {
  cart = [];
  clearCartStorage();
}

export function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
