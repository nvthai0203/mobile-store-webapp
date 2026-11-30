import { PLACEHOLDER_IMG } from "../config/api.js";
import { formatVnd } from "../utils/format.js";

function resolveImg(img) {
  if (!img) return PLACEHOLDER_IMG;
  if (/^https?:\/\//i.test(img)) return img;
  return PLACEHOLDER_IMG;
}

export function filterProductsByType(products, type) {
  if (!type || type === "all") return products;
  return products.filter(
    (product) => String(product.type).toLowerCase() === type.toLowerCase()
  );
}

export function renderProductList(container, products, onAddToCart) {
  if (!container) return;

  if (!products.length) {
    container.innerHTML = `
      <div class="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        Không có sản phẩm phù hợp.
      </div>
    `;
    return;
  }

  container.innerHTML = products
    .map(
      (product) => `
      <article class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <img
          src="${resolveImg(product.img)}"
          alt="${escapeHtml(product.name)}"
          class="product-thumb h-44 w-full"
          loading="lazy"
        />
        <div class="flex flex-1 flex-col gap-2 p-4">
          <span class="inline-flex w-fit rounded bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase text-slate-600">
            ${escapeHtml(product.type || "")}
          </span>
          <h3 class="text-base font-semibold leading-snug">${escapeHtml(product.name)}</h3>
          <p class="line-clamp-2 text-sm text-slate-500">${escapeHtml(product.desc || "")}</p>
          <p class="mt-auto text-lg font-bold text-sky-700">${formatVnd(product.price)}</p>
          <button
            type="button"
            data-add-id="${product.id}"
            class="mt-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
          >
            Thêm vào giỏ
          </button>
        </div>
      </article>
    `
    )
    .join("");

  container.querySelectorAll("[data-add-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-add-id");
      const product = products.find((item) => String(item.id) === String(id));
      if (product) onAddToCart(product);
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
