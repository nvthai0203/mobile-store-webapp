import { PLACEHOLDER_IMG } from "../config/api.js";
import { formatVnd } from "../utils/format.js";

function resolveImg(img) {
  if (!img) return PLACEHOLDER_IMG;
  if (/^https?:\/\//i.test(img)) return img;
  return PLACEHOLDER_IMG;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function searchProducts(products, keyword) {
  const q = String(keyword || "")
    .trim()
    .toLowerCase();
  if (!q) return products;
  return products.filter((product) =>
    String(product.name || "")
      .toLowerCase()
      .includes(q)
  );
}

export function sortProducts(products, sortMode) {
  const list = [...products];
  if (sortMode === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortMode === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }
  return list;
}

export function renderAdminTable(container, products, { onEdit, onDelete }) {
  if (!container) return;

  if (!products.length) {
    container.innerHTML = `
      <tr>
        <td colspan="6" class="px-3 py-10 text-center text-slate-500">
          Không có sản phẩm nào.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = products
    .map(
      (product) => `
      <tr>
        <td class="px-3 py-3">
          <img
            src="${resolveImg(product.img)}"
            alt=""
            class="product-thumb h-12 w-12 rounded"
          />
        </td>
        <td class="px-3 py-3">
          <p class="font-medium">${escapeHtml(product.name)}</p>
          <p class="mt-0.5 line-clamp-1 text-xs text-slate-500">${escapeHtml(product.desc || "")}</p>
        </td>
        <td class="px-3 py-3 whitespace-nowrap">${formatVnd(product.price)}</td>
        <td class="px-3 py-3 uppercase text-xs font-medium text-slate-600">${escapeHtml(product.type || "")}</td>
        <td class="px-3 py-3 text-slate-600">${escapeHtml(product.screen || "")}</td>
        <td class="px-3 py-3">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              data-edit-id="${product.id}"
              class="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
            >
              Sửa
            </button>
            <button
              type="button"
              data-delete-id="${product.id}"
              class="rounded border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              Xóa
            </button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  container.querySelectorAll("[data-edit-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-edit-id");
      const product = products.find((item) => String(item.id) === String(id));
      if (product) onEdit(product);
    });
  });

  container.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-delete-id");
      onDelete(id);
    });
  });
}

export function clearFormErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach((el) => {
    el.textContent = "";
    el.classList.add("hidden");
  });
}

export function showFormErrors(form, errors) {
  clearFormErrors(form);
  Object.entries(errors).forEach(([field, message]) => {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (!el) return;
    el.textContent = message;
    el.classList.remove("hidden");
  });
}

export function fillProductForm(form, product) {
  const idInput = document.getElementById("product-id");
  if (idInput) idInput.value = product?.id || "";

  const fields = [
    "name",
    "price",
    "screen",
    "backCamera",
    "frontCamera",
    "img",
    "desc",
    "type",
  ];

  fields.forEach((field) => {
    const input = form.elements.namedItem(field);
    if (!input) return;
    input.value = product ? (product[field] ?? "") : "";
  });
}

export function readProductForm(form) {
  return {
    id: document.getElementById("product-id")?.value || "",
    name: form.elements.namedItem("name")?.value?.trim() || "",
    price: form.elements.namedItem("price")?.value || "",
    screen: form.elements.namedItem("screen")?.value?.trim() || "",
    backCamera: form.elements.namedItem("backCamera")?.value?.trim() || "",
    frontCamera: form.elements.namedItem("frontCamera")?.value?.trim() || "",
    img: form.elements.namedItem("img")?.value?.trim() || "",
    desc: form.elements.namedItem("desc")?.value?.trim() || "",
    type: form.elements.namedItem("type")?.value || "",
  };
}
