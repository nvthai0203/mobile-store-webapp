import { PLACEHOLDER_IMG } from "../config/api.js";
import { formatVnd } from "../utils/format.js";

export function resolveImg(img) {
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

export function updateImagePreview(url) {
  const wrap = document.getElementById("img-preview-wrap");
  const preview = document.getElementById("img-preview");
  const hint = document.getElementById("img-preview-hint");
  if (!wrap || !preview) return;

  const value = String(url || "").trim();

  if (!value) {
    wrap.classList.add("hidden");
    hint?.classList.add("hidden");
    preview.onerror = null;
    preview.onload = null;
    preview.removeAttribute("src");
    return;
  }

  wrap.classList.remove("hidden");
  hint?.classList.add("hidden");

  if (!/^https?:\/\//i.test(value)) {
    preview.onerror = null;
    preview.onload = null;
    preview.src = PLACEHOLDER_IMG;
    hint?.classList.remove("hidden");
    return;
  }

  let usedFallback = false;
  preview.onerror = () => {
    if (usedFallback) return;
    usedFallback = true;
    preview.src = PLACEHOLDER_IMG;
    hint?.classList.remove("hidden");
  };
  preview.onload = () => {
    if (!usedFallback) hint?.classList.add("hidden");
  };
  preview.src = value;
}

export function searchProducts(products, keyword) {
  const q = String(keyword || "")
    .trim()
    .toLowerCase();
  if (!q) return products;
  return products.filter((product) => {
    const name = String(product.name || "").toLowerCase();
    const desc = String(product.desc || "").toLowerCase();
    return name.includes(q) || desc.includes(q);
  });
}

export function filterProductsByType(products, typeFilter) {
  const type = String(typeFilter || "all")
    .trim()
    .toLowerCase();
  if (!type || type === "all") return products;
  return products.filter(
    (product) => String(product.type || "").toLowerCase() === type
  );
}

export function sortProducts(products, sortMode) {
  const list = [...products];
  if (sortMode === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortMode === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else if (sortMode === "name-asc") {
    list.sort((a, b) =>
      String(a.name || "").localeCompare(String(b.name || ""), "vi", {
        sensitivity: "base",
      })
    );
  } else if (sortMode === "name-desc") {
    list.sort((a, b) =>
      String(b.name || "").localeCompare(String(a.name || ""), "vi", {
        sensitivity: "base",
      })
    );
  }
  return list;
}

export const PAGE_SIZE = 10;

export function paginateProducts(products, page, pageSize = PAGE_SIZE) {
  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = products.slice(start, start + pageSize);

  return {
    items,
    page: safePage,
    totalPages,
    total,
    start: total === 0 ? 0 : start + 1,
    end: total === 0 ? 0 : start + items.length,
  };
}

export function getPageItems(page, totalPages) {
  const safeTotal = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.min(Math.max(1, Number(page) || 1), safeTotal);

  if (safeTotal <= 7) {
    return Array.from({ length: safeTotal }, (_, index) => index + 1);
  }

  const pages = new Set([1, safeTotal, safePage, safePage - 1, safePage + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= safeTotal)
    .sort((a, b) => a - b);

  /** @type {Array<number | string>} */
  const items = [];
  for (const value of sorted) {
    const previous = items[items.length - 1];
    if (typeof previous === "number" && value - previous > 1) {
      items.push("…");
    }
    items.push(value);
  }
  return items;
}

export function renderPagination(container, { page, totalPages }, { onPageChange }) {
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;
  const pageButtons = getPageItems(page, totalPages)
    .map((item) => {
      if (item === "…") {
        return `
          <span class="min-w-9 px-1 py-1.5 text-center text-sm text-slate-400" aria-hidden="true">
            …
          </span>
        `;
      }

      const pageNumber = item;
      const isActive = pageNumber === page;
      return `
        <button
          type="button"
          data-page="${pageNumber}"
          class="min-w-9 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition ${
            isActive
              ? "border-sky-600 bg-sky-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }"
          ${isActive ? "aria-current=\"page\"" : ""}
        >
          ${pageNumber}
        </button>
      `;
    })
    .join("");

  container.innerHTML = `
    <button
      type="button"
      data-page-action="prev"
      class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      ${prevDisabled ? "disabled" : ""}
    >
      Trước
    </button>
    ${pageButtons}
    <button
      type="button"
      data-page-action="next"
      class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      ${nextDisabled ? "disabled" : ""}
    >
      Sau
    </button>
  `;

  container.querySelector("[data-page-action='prev']")?.addEventListener("click", () => {
    if (page > 1) onPageChange(page - 1);
  });

  container.querySelector("[data-page-action='next']")?.addEventListener("click", () => {
    if (page < totalPages) onPageChange(page + 1);
  });

  container.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextPage = Number(button.getAttribute("data-page"));
      if (nextPage !== page) onPageChange(nextPage);
    });
  });
}

export function renderAdminTable(
  container,
  products,
  {
    onEdit,
    onDelete,
    onDetail,
    selectedIds,
    onToggleSelect,
    emptyMessage,
    onClearFilters,
  }
) {
  if (!container) return;

  const selected = selectedIds instanceof Set ? selectedIds : new Set();

  if (!products.length) {
    const message = emptyMessage || "Không có sản phẩm nào.";
    const clearButton = onClearFilters
      ? `
          <div class="mt-3">
            <button
              type="button"
              data-clear-filters
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Xóa bộ lọc
            </button>
          </div>
        `
      : "";

    container.innerHTML = `
      <tr>
        <td colspan="7" class="px-3 py-10 text-center text-slate-500">
          <p>${escapeHtml(message)}</p>
          ${clearButton}
        </td>
      </tr>
    `;

    container
      .querySelector("[data-clear-filters]")
      ?.addEventListener("click", () => onClearFilters());
    return;
  }

  const placeholderAttr = escapeHtml(PLACEHOLDER_IMG);

  container.innerHTML = products
    .map((product) => {
      const id = String(product.id);
      const checked = selected.has(id) ? "checked" : "";
      return `
      <tr>
        <td class="px-3 py-3">
          <input
            type="checkbox"
            data-select-id="${id}"
            class="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            ${checked}
            aria-label="Chọn sản phẩm ${escapeHtml(product.name || id)}"
          />
        </td>
        <td class="px-3 py-3">
          <img
            src="${resolveImg(product.img)}"
            alt=""
            class="product-thumb h-12 w-12 rounded"
            onerror="this.onerror=null;this.src='${placeholderAttr}'"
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
              data-detail-id="${product.id}"
              class="rounded border border-sky-200 px-2.5 py-1 text-xs font-medium text-sky-700 hover:bg-sky-50"
            >
              Chi tiết
            </button>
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
    `;
    })
    .join("");

  container.querySelectorAll("[data-select-id]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const id = checkbox.getAttribute("data-select-id");
      if (id && onToggleSelect) onToggleSelect(id, checkbox.checked);
    });
  });

  container.querySelectorAll("[data-detail-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-detail-id");
      const product = products.find((item) => String(item.id) === String(id));
      if (product && onDetail) onDetail(product);
    });
  });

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

export function syncSelectAllCheckbox(checkbox, pageProducts, selectedIds) {
  if (!checkbox) return;
  const ids = (pageProducts || []).map((product) => String(product.id));
  if (!ids.length) {
    checkbox.checked = false;
    checkbox.indeterminate = false;
    checkbox.disabled = true;
    return;
  }

  checkbox.disabled = false;
  const selectedCount = ids.filter((id) => selectedIds.has(id)).length;
  checkbox.checked = selectedCount === ids.length;
  checkbox.indeterminate = selectedCount > 0 && selectedCount < ids.length;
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

  updateImagePreview(product?.img || "");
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
