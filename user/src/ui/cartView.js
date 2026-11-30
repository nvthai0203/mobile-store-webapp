import {
  cart,
  decreaseQty,
  getCartTotal,
  increaseQty,
  removeFromCart,
} from "../store/cart.js";
import { formatVnd } from "../utils/format.js";
import { PLACEHOLDER_IMG } from "../config/api.js";

function resolveImg(img) {
  if (!img) return PLACEHOLDER_IMG;
  if (/^https?:\/\//i.test(img)) return img;
  return PLACEHOLDER_IMG;
}

export function renderCart() {
  const body = document.getElementById("cart-body");
  const totalEl = document.getElementById("cart-total");
  const emptyEl = document.getElementById("cart-empty");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (!body || !totalEl) return;

  if (!cart.length) {
    body.innerHTML = "";
    if (emptyEl) emptyEl.classList.remove("hidden");
    if (checkoutBtn) checkoutBtn.disabled = true;
    totalEl.textContent = formatVnd(0);
    return;
  }

  if (emptyEl) emptyEl.classList.add("hidden");
  if (checkoutBtn) checkoutBtn.disabled = false;

  body.innerHTML = cart
    .map(
      (item) => `
      <tr>
        <td class="px-3 py-3">
          <div class="flex items-center gap-3">
            <img
              src="${resolveImg(item.img)}"
              alt=""
              class="product-thumb h-12 w-12 rounded object-cover"
            />
            <div>
              <p class="font-medium">${escapeHtml(item.name)}</p>
              <p class="text-xs uppercase text-slate-500">${escapeHtml(item.type || "")}</p>
            </div>
          </div>
        </td>
        <td class="px-3 py-3 whitespace-nowrap">${formatVnd(item.price)}</td>
        <td class="px-3 py-3">
          <div class="inline-flex items-center gap-2">
            <button
              type="button"
              data-dec-id="${item.id}"
              class="h-8 w-8 rounded border border-slate-300 bg-white text-lg leading-none hover:bg-slate-50"
            >−</button>
            <span class="min-w-6 text-center font-medium">${item.quantity}</span>
            <button
              type="button"
              data-inc-id="${item.id}"
              class="h-8 w-8 rounded border border-slate-300 bg-white text-lg leading-none hover:bg-slate-50"
            >+</button>
          </div>
        </td>
        <td class="px-3 py-3 whitespace-nowrap font-medium">
          ${formatVnd(item.price * item.quantity)}
        </td>
        <td class="px-3 py-3 text-right">
          <button
            type="button"
            data-remove-id="${item.id}"
            class="text-sm font-medium text-rose-600 hover:text-rose-500"
          >
            Xóa
          </button>
        </td>
      </tr>
    `
    )
    .join("");

  totalEl.textContent = formatVnd(getCartTotal());

  body.querySelectorAll("[data-inc-id]").forEach((button) => {
    button.addEventListener("click", () => {
      increaseQty(button.getAttribute("data-inc-id"));
      renderCart();
    });
  });

  body.querySelectorAll("[data-dec-id]").forEach((button) => {
    button.addEventListener("click", () => {
      decreaseQty(button.getAttribute("data-dec-id"));
      renderCart();
    });
  });

  body.querySelectorAll("[data-remove-id]").forEach((button) => {
    button.addEventListener("click", () => {
      removeFromCart(button.getAttribute("data-remove-id"));
      renderCart();
    });
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
