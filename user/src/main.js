import { getProducts } from "./services/productService.js";
import { addToCart, clearCart, initCart } from "./store/cart.js";
import { renderHeader } from "./ui/layout.js";
import {
  filterProductsByType,
  renderProductList,
} from "./ui/productList.js";
import { renderCart } from "./ui/cartView.js";

/** @type {import('./models/Product.js').Product[]} */
let allProducts = [];

function setStatus(message, isError = false) {
  const el = document.getElementById("product-status");
  if (!el) return;
  el.textContent = message;
  el.className = isError
    ? "mb-4 text-sm text-rose-600"
    : "mb-4 text-sm text-slate-500";
}

function refreshProductList() {
  const filterEl = document.getElementById("type-filter");
  const type = filterEl ? filterEl.value : "all";
  const filtered = filterProductsByType(allProducts, type);
  renderProductList(
    document.getElementById("product-list"),
    filtered,
    (product) => {
      addToCart(product);
      renderCart();
    }
  );
  setStatus(`Hiển thị ${filtered.length} / ${allProducts.length} sản phẩm`);
}

async function loadProducts() {
  setStatus("Đang tải sản phẩm...");
  try {
    allProducts = await getProducts();
    refreshProductList();
  } catch (error) {
    console.error(error);
    setStatus("Không tải được sản phẩm. Kiểm tra MockAPI hoặc mạng.", true);
    renderProductList(document.getElementById("product-list"), [], () => {});
  }
}

function bindEvents() {
  const filterEl = document.getElementById("type-filter");
  if (filterEl) {
    filterEl.addEventListener("change", () => {
      refreshProductList();
    });
  }

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (!confirm("Xác nhận thanh toán và xóa giỏ hàng?")) return;
      clearCart();
      renderCart();
      alert("Thanh toán thành công. Giỏ hàng đã được làm trống.");
    });
  }
}

function init() {
  renderHeader(document.getElementById("app-header"));
  initCart();
  renderCart();
  bindEvents();
  loadProducts();
}

init();
