import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";
import { normalizeText } from "../../../shared/utils/text.js";

// Thứ tự các ô trong form, dùng để đưa focus tới ô lỗi đầu tiên
export const FORM_FIELDS = [
  "name",
  "price",
  "type",
  "img",
  "screen",
  "backCamera",
  "frontCamera",
  "desc",
];

const HIGHLIGHT_DURATION = 2500;

export function resolveImg(img) {
  if (!img) return PLACEHOLDER_IMG;
  if (/^https?:\/\//i.test(img)) return img;
  return PLACEHOLDER_IMG;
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

// Tìm theo tên hoặc mô tả, không phân biệt hoa thường và dấu ("dien thoai" khớp "Điện thoại")
export function searchProducts(products, keyword) {
  const q = normalizeText(keyword);
  if (!q) return products;
  return products.filter((product) => {
    return (
      normalizeText(product.name).includes(q) ||
      normalizeText(product.desc).includes(q)
    );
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
              ? "border-blue-600 bg-blue-600 text-white"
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
    emptyAction,
    highlightId,
  }
) {
  if (!container) return;

  const selected = selectedIds instanceof Set ? selectedIds : new Set();

  if (!products.length) {
    const message = emptyMessage || "Không có sản phẩm nào.";
    const actionButton = emptyAction
      ? `
          <div class="mt-3">
            <button
              type="button"
              data-empty-action
              class="h-9 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              ${escapeHtml(emptyAction.label)}
            </button>
          </div>
        `
      : "";

    container.innerHTML = `
      <tr>
        <td colspan="7" class="px-3 py-10 text-center text-slate-500">
          <p>${escapeHtml(message)}</p>
          ${actionButton}
        </td>
      </tr>
    `;

    container
      .querySelector("[data-empty-action]")
      ?.addEventListener("click", () => emptyAction.onClick());
    return;
  }

  const placeholderAttr = escapeHtml(PLACEHOLDER_IMG);
  const actionButtonClass =
    "h-9 rounded-lg border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

  container.innerHTML = products
    .map((product) => {
      const id = String(product.id);
      const safeId = escapeHtml(id);
      const safeName = escapeHtml(product.name || id);
      const checked = selected.has(id) ? "checked" : "";
      const isHighlighted = highlightId != null && String(highlightId) === id;
      return `
      <tr data-row-id="${safeId}" class="transition-colors duration-1000 ${isHighlighted ? "bg-emerald-50" : ""}">
        <td class="px-3 py-3">
          <input
            type="checkbox"
            data-select-id="${safeId}"
            class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            ${checked}
            aria-label="Chọn sản phẩm ${safeName}"
          />
        </td>
        <td class="px-3 py-3">
          <img
            src="${escapeHtml(resolveImg(product.img))}"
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
              data-detail-id="${safeId}"
              aria-label="Xem chi tiết ${safeName}"
              class="${actionButtonClass} border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              Chi tiết
            </button>
            <button
              type="button"
              data-edit-id="${safeId}"
              aria-label="Sửa ${safeName}"
              class="${actionButtonClass} border-slate-300 hover:bg-slate-50"
            >
              Sửa
            </button>
            <button
              type="button"
              data-delete-id="${safeId}"
              aria-label="Xóa ${safeName}"
              class="${actionButtonClass} border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              Xóa
            </button>
          </div>
        </td>
      </tr>
    `;
    })
    .join("");

  // Dòng vừa thêm / sửa được tô nền xanh nhạt rồi nhạt dần
  if (highlightId != null) {
    const row = container.querySelector(
      `[data-row-id="${CSS.escape(String(highlightId))}"]`
    );
    if (row) {
      row.scrollIntoView({ block: "nearest" });
      window.setTimeout(() => row.classList.remove("bg-emerald-50"), HIGHLIGHT_DURATION);
    }
  }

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
    form.elements.namedItem(el.dataset.errorFor)?.removeAttribute("aria-invalid");
  });
}

// Xóa lỗi của một ô ngay khi người dùng sửa lại ô đó
export function clearFieldError(form, field) {
  const el = form.querySelector(`[data-error-for="${field}"]`);
  if (!el || el.classList.contains("hidden")) return;
  el.textContent = "";
  el.classList.add("hidden");
  form.elements.namedItem(field)?.removeAttribute("aria-invalid");
}

// Hiện lỗi, gắn aria-invalid / aria-describedby cho từng ô và trả về ô lỗi đầu tiên
export function showFormErrors(form, errors) {
  clearFormErrors(form);
  Object.entries(errors).forEach(([field, message]) => {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (!el) return;
    el.textContent = message;
    el.classList.remove("hidden");
    form.elements.namedItem(field)?.setAttribute("aria-invalid", "true");
  });

  const firstField = FORM_FIELDS.find((field) => errors[field]);
  return firstField ? form.elements.namedItem(firstField) : null;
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
    name: (form.elements.namedItem("name")?.value || "").trim().replace(/\s+/g, " "),
    price: form.elements.namedItem("price")?.value || "",
    screen: form.elements.namedItem("screen")?.value?.trim() || "",
    backCamera: form.elements.namedItem("backCamera")?.value?.trim() || "",
    frontCamera: form.elements.namedItem("frontCamera")?.value?.trim() || "",
    img: form.elements.namedItem("img")?.value?.trim() || "",
    desc: form.elements.namedItem("desc")?.value?.trim() || "",
    type: form.elements.namedItem("type")?.value || "",
  };
}
