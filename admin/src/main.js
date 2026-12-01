import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "./services/productService.js";
import { validateProductForm } from "./utils/validate.js";
import { renderHeader } from "./ui/layout.js";
import { releaseFocus, trapFocus } from "./ui/modalFocus.js";
import { formatVnd } from "./utils/format.js";
import {
  PAGE_SIZE,
  clearFormErrors,
  fillProductForm,
  filterProductsByType,
  paginateProducts,
  readProductForm,
  renderAdminTable,
  renderPagination,
  resolveImg,
  searchProducts,
  showFormErrors,
  sortProducts,
  syncSelectAllCheckbox,
  updateImagePreview,
} from "./ui/adminTable.js";

/** @type {import('./models/Product.js').Product[]} */
let allProducts = [];
let currentPage = 1;
/** @type {Set<string>} */
let selectedIds = new Set();
/** @type {string[]} */
let pendingDeleteIds = [];
/** @type {import('./models/Product.js').Product | null} */
let pendingDetailProduct = null;
let isDeleting = false;
let isSaving = false;
/** @type {number | null} */
let toastTimer = null;
/** @type {import('./models/Product.js').Product[]} */
let currentPageProducts = [];

function setStatus(message, isError = false) {
  const el = document.getElementById("admin-status");
  if (!el) return;
  el.textContent = message;
  el.className = isError
    ? "mb-3 text-sm text-rose-600"
    : "mb-3 text-sm text-slate-500";
}

function showToast(message, type = "success") {
  const toast = document.getElementById("admin-toast");
  if (!toast) return;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }

  toast.textContent = message;
  toast.className =
    type === "error"
      ? "fixed right-4 top-4 z-[60] max-w-sm rounded-lg bg-rose-600 px-4 py-3 text-sm font-medium text-white shadow-lg"
      : "fixed right-4 top-4 z-[60] max-w-sm rounded-lg bg-sky-600 px-4 py-3 text-sm font-medium text-white shadow-lg";
  toast.classList.remove("hidden");

  toastTimer = window.setTimeout(() => {
    toast.classList.add("hidden");
    toastTimer = null;
  }, 2500);
}

function getModal() {
  return document.getElementById("product-modal");
}

function getDeleteModal() {
  return document.getElementById("delete-confirm-modal");
}

function getDetailModal() {
  return document.getElementById("detail-modal");
}

function setDetailText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = value || "—";
}

function openDetailModal(product) {
  const modal = getDetailModal();
  if (!modal || !product) return;

  pendingDetailProduct = product;

  const img = document.getElementById("detail-img");
  if (img) {
    img.onerror = () => {
      img.onerror = null;
      img.src = resolveImg("");
    };
    img.src = resolveImg(product.img);
    img.alt = product.name || "Ảnh sản phẩm";
  }

  setDetailText("detail-name", product.name);
  setDetailText("detail-price", formatVnd(product.price));
  setDetailText("detail-type", product.type);
  setDetailText("detail-screen", product.screen);
  setDetailText("detail-backCamera", product.backCamera);
  setDetailText("detail-frontCamera", product.frontCamera);
  setDetailText("detail-desc", product.desc);
  setDetailText("detail-img-url", product.img);

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  trapFocus(modal, {
    onEscape: () => closeDetailModal(),
  });
}

function closeDetailModal() {
  const modal = getDetailModal();
  if (!modal) return;
  pendingDetailProduct = null;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  releaseFocus();
}

function editFromDetail() {
  const product = pendingDetailProduct;
  if (!product) return;
  closeDetailModal();
  openModal("edit", product);
}

function setSaveLoading(loading) {
  const saveBtn = document.getElementById("save-product-btn");
  const cancelBtn = document.getElementById("cancel-modal-btn");
  const closeBtn = document.getElementById("close-modal-btn");
  if (saveBtn) {
    saveBtn.disabled = loading;
    saveBtn.textContent = loading ? "Đang lưu..." : "Lưu";
  }
  if (cancelBtn) cancelBtn.disabled = loading;
  if (closeBtn) closeBtn.disabled = loading;
}

function openModal(mode, product = null) {
  const modal = getModal();
  const title = document.getElementById("modal-title");
  const form = document.getElementById("product-form");
  if (!modal || !form) return;

  isSaving = false;
  setSaveLoading(false);
  title.textContent = mode === "edit" ? "Cập nhật sản phẩm" : "Thêm sản phẩm";
  fillProductForm(form, product);
  clearFormErrors(form);
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  trapFocus(modal, {
    onEscape: () => closeModal(),
  });
}

function closeModal() {
  if (isSaving) return;
  const modal = getModal();
  if (!modal) return;
  setSaveLoading(false);
  updateImagePreview("");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  releaseFocus();
}

function setDeleteConfirmLoading(loading) {
  const confirmBtn = document.getElementById("confirm-delete-btn");
  const bulkBtn = document.getElementById("bulk-delete-btn");
  if (confirmBtn) {
    confirmBtn.disabled = loading;
    confirmBtn.textContent = loading ? "Đang xóa..." : "Xóa";
  }
  if (bulkBtn) bulkBtn.disabled = loading || selectedIds.size === 0;
}

function updateBulkToolbar() {
  const toolbar = document.getElementById("bulk-actions");
  const countEl = document.getElementById("bulk-selected-count");
  const bulkBtn = document.getElementById("bulk-delete-btn");
  const count = selectedIds.size;

  if (toolbar) {
    toolbar.classList.toggle("hidden", count === 0);
    toolbar.classList.toggle("flex", count > 0);
  }
  if (countEl) {
    countEl.textContent = `Đã chọn ${count} sản phẩm`;
  }
  if (bulkBtn) {
    bulkBtn.disabled = isDeleting || count === 0;
  }
}

function pruneSelectedIds() {
  const existing = new Set(allProducts.map((item) => String(item.id)));
  selectedIds = new Set([...selectedIds].filter((id) => existing.has(id)));
}

function toggleSelect(id, checked) {
  const key = String(id);
  if (checked) selectedIds.add(key);
  else selectedIds.delete(key);
  updateBulkToolbar();
  syncSelectAllCheckbox(
    document.getElementById("select-all-page"),
    currentPageProducts,
    selectedIds
  );
}

function toggleSelectPage(checked) {
  currentPageProducts.forEach((product) => {
    const id = String(product.id);
    if (checked) selectedIds.add(id);
    else selectedIds.delete(id);
  });
  updateBulkToolbar();
  refreshTable();
}

function openDeleteConfirm(ids) {
  const modal = getDeleteModal();
  const message = document.getElementById("delete-confirm-message");
  if (!modal) return;

  const list = (Array.isArray(ids) ? ids : [ids])
    .map((id) => String(id))
    .filter(Boolean);
  if (!list.length) return;

  pendingDeleteIds = list;
  isDeleting = false;
  setDeleteConfirmLoading(false);

  if (message) {
    if (list.length === 1) {
      const product = allProducts.find(
        (item) => String(item.id) === String(list[0])
      );
      const productName = product?.name?.trim();
      message.textContent = productName
        ? `Bạn có chắc muốn xóa sản phẩm "${productName}"?`
        : "Bạn có chắc muốn xóa sản phẩm này?";
    } else {
      message.textContent = `Bạn có chắc muốn xóa ${list.length} sản phẩm đã chọn?`;
    }
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  trapFocus(modal, {
    onEscape: () => closeDeleteConfirm(),
  });
}

function closeDeleteConfirm() {
  if (isDeleting) return;
  const modal = getDeleteModal();
  if (!modal) return;
  pendingDeleteIds = [];
  setDeleteConfirmLoading(false);
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  releaseFocus();
}

async function confirmDelete() {
  if (!pendingDeleteIds.length || isDeleting) return;

  const ids = [...pendingDeleteIds];
  isDeleting = true;
  setDeleteConfirmLoading(true);

  const deletedIds = [];
  let failCount = 0;
  for (const id of ids) {
    try {
      await deleteProduct(id);
      deletedIds.push(id);
    } catch (error) {
      failCount += 1;
      console.error(error);
    }
  }

  if (deletedIds.length) {
    const deletedSet = new Set(deletedIds.map(String));
    allProducts = allProducts.filter(
      (item) => !deletedSet.has(String(item.id))
    );
    deletedIds.forEach((id) => selectedIds.delete(String(id)));
  }

  pendingDeleteIds = [];
  isDeleting = false;
  setDeleteConfirmLoading(false);
  closeDeleteConfirm();
  refreshTable();

  if (failCount === 0) {
    showToast(
      deletedIds.length === 1
        ? "Đã xóa sản phẩm."
        : `Đã xóa ${deletedIds.length} sản phẩm.`,
      "success"
    );
  } else if (deletedIds.length === 0) {
    showToast("Xóa thất bại. Thử lại sau.", "error");
  } else {
    showToast(
      `Đã xóa ${deletedIds.length} sản phẩm, ${failCount} thất bại.`,
      "error"
    );
  }
}

function hasActiveFilters() {
  const keyword = document.getElementById("search-input")?.value?.trim() || "";
  const typeFilter = document.getElementById("type-filter")?.value || "all";
  const sortMode = document.getElementById("sort-select")?.value || "default";
  return Boolean(keyword) || typeFilter !== "all" || sortMode !== "default";
}

function clearFilters() {
  const searchInput = document.getElementById("search-input");
  const typeFilter = document.getElementById("type-filter");
  const sortSelect = document.getElementById("sort-select");
  if (searchInput) searchInput.value = "";
  if (typeFilter) typeFilter.value = "all";
  if (sortSelect) sortSelect.value = "default";
  currentPage = 1;
  refreshTable();
}

function getFilteredProducts() {
  const keyword = document.getElementById("search-input")?.value || "";
  const typeFilter = document.getElementById("type-filter")?.value || "all";
  const sortMode = document.getElementById("sort-select")?.value || "default";
  let list = searchProducts(allProducts, keyword);
  list = filterProductsByType(list, typeFilter);
  list = sortProducts(list, sortMode);
  return list;
}

function refreshTable() {
  pruneSelectedIds();
  const list = getFilteredProducts();
  const pagination = paginateProducts(list, currentPage, PAGE_SIZE);
  currentPage = pagination.page;
  currentPageProducts = pagination.items;
  const filtersActive = hasActiveFilters();

  renderAdminTable(document.getElementById("admin-table-body"), pagination.items, {
    onEdit: (product) => openModal("edit", product),
    onDelete: (id) => openDeleteConfirm(id),
    onDetail: (product) => openDetailModal(product),
    selectedIds,
    onToggleSelect: toggleSelect,
    emptyMessage:
      pagination.total === 0 && filtersActive
        ? "Không có sản phẩm khớp bộ lọc hiện tại."
        : "Không có sản phẩm nào.",
    onClearFilters:
      pagination.total === 0 && filtersActive ? clearFilters : undefined,
  });

  syncSelectAllCheckbox(
    document.getElementById("select-all-page"),
    currentPageProducts,
    selectedIds
  );
  updateBulkToolbar();

  renderPagination(
    document.getElementById("admin-pagination"),
    { page: pagination.page, totalPages: pagination.totalPages },
    {
      onPageChange: (page) => {
        currentPage = page;
        refreshTable();
      },
    }
  );

  if (pagination.total === 0) {
    setStatus(`Hiển thị 0 / ${allProducts.length} sản phẩm`);
    return;
  }

  setStatus(
    `Hiển thị ${pagination.start}–${pagination.end} / ${pagination.total} sản phẩm (trang ${pagination.page}/${pagination.totalPages})`
  );
}

async function loadProducts() {
  setStatus("Đang tải danh sách...");
  try {
    allProducts = await getProducts();
    currentPage = 1;
    refreshTable();
  } catch (error) {
    console.error(error);
    setStatus("Không tải được dữ liệu từ MockAPI.", true);
    showToast("Không tải được dữ liệu từ MockAPI.", "error");
    renderAdminTable(document.getElementById("admin-table-body"), [], {
      onEdit: () => {},
      onDelete: () => {},
      onDetail: () => {},
      emptyMessage: "Không tải được dữ liệu từ MockAPI.",
    });
    renderPagination(
      document.getElementById("admin-pagination"),
      { page: 1, totalPages: 1 },
      { onPageChange: () => {} }
    );
  }
}

function bindEvents() {
  document
    .getElementById("open-create-btn")
    ?.addEventListener("click", () => openModal("create"));

  document
    .getElementById("close-modal-btn")
    ?.addEventListener("click", closeModal);
  document
    .getElementById("cancel-modal-btn")
    ?.addEventListener("click", closeModal);

  getModal()?.addEventListener("click", (event) => {
    if (event.target === getModal()) closeModal();
  });

  document
    .getElementById("close-delete-modal-btn")
    ?.addEventListener("click", closeDeleteConfirm);
  document
    .getElementById("cancel-delete-btn")
    ?.addEventListener("click", closeDeleteConfirm);
  document
    .getElementById("confirm-delete-btn")
    ?.addEventListener("click", () => {
      confirmDelete();
    });

  getDeleteModal()?.addEventListener("click", (event) => {
    if (event.target === getDeleteModal()) closeDeleteConfirm();
  });

  document.getElementById("bulk-delete-btn")?.addEventListener("click", () => {
    if (!selectedIds.size || isDeleting) return;
    openDeleteConfirm([...selectedIds]);
  });

  document
    .getElementById("select-all-page")
    ?.addEventListener("change", (event) => {
      toggleSelectPage(Boolean(event.target.checked));
    });

  document
    .getElementById("close-detail-modal-btn")
    ?.addEventListener("click", closeDetailModal);
  document
    .getElementById("close-detail-btn")
    ?.addEventListener("click", closeDetailModal);
  document
    .getElementById("detail-edit-btn")
    ?.addEventListener("click", editFromDetail);

  getDetailModal()?.addEventListener("click", (event) => {
    if (event.target === getDetailModal()) closeDetailModal();
  });

  document.getElementById("search-input")?.addEventListener("input", () => {
    currentPage = 1;
    refreshTable();
  });
  document.getElementById("type-filter")?.addEventListener("change", () => {
    currentPage = 1;
    refreshTable();
  });
  document.getElementById("sort-select")?.addEventListener("change", () => {
    currentPage = 1;
    refreshTable();
  });

  const imgInput = document.getElementById("img");
  imgInput?.addEventListener("input", () => {
    updateImagePreview(imgInput.value);
  });
  imgInput?.addEventListener("change", () => {
    updateImagePreview(imgInput.value);
  });

  document
    .getElementById("product-form")
    ?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSaving) return;

      const form = event.currentTarget;
      const values = readProductForm(form);
      const { valid, errors } = validateProductForm(values);

      if (!valid) {
        showFormErrors(form, errors);
        return;
      }

      const payload = {
        name: values.name,
        price: Number(values.price),
        screen: values.screen,
        backCamera: values.backCamera,
        frontCamera: values.frontCamera,
        img: values.img,
        desc: values.desc,
        type: values.type,
      };

      isSaving = true;
      setSaveLoading(true);

      try {
        if (values.id) {
          const updated = await updateProduct(values.id, payload);
          allProducts = allProducts.map((item) =>
            String(item.id) === String(values.id) ? updated : item
          );
          showToast("Đã cập nhật sản phẩm.", "success");
        } else {
          const created = await createProduct(payload);
          allProducts = [created, ...allProducts];
          currentPage = 1;
          showToast("Đã thêm sản phẩm mới.", "success");
        }
        isSaving = false;
        setSaveLoading(false);
        closeModal();
        refreshTable();
      } catch (error) {
        console.error(error);
        isSaving = false;
        setSaveLoading(false);
        showToast("Lưu sản phẩm thất bại.", "error");
      }
    });
}

function init() {
  renderHeader(document.getElementById("app-header"));
  bindEvents();
  loadProducts();
}

init();
