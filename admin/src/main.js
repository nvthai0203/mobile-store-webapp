import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "./services/productService.js";
import { findDuplicateName, isSameName, validateProductForm } from "./utils/validate.js";
import { renderHeader } from "./ui/layout.js";
import { releaseFocus, trapFocus } from "./ui/modalFocus.js";
import { formatVnd } from "../../shared/utils/format.js";
import { Product } from "../../shared/models/Product.js";
import {
  FORM_FIELDS,
  PAGE_SIZE,
  brandLabel,
  clearFieldError,
  clearFormErrors,
  fillProductForm,
  filterProductsByType,
  paginateProducts,
  readProductForm,
  renderAdminTable,
  renderAdminTableSkeleton,
  renderPagination,
  resolveImg,
  searchProducts,
  setRowSelected,
  showFormErrors,
  sortProducts,
  syncSelectAllCheckbox,
  updateImagePreview,
} from "./ui/adminTable.js";

const TOAST_DURATION = { success: 2500, info: 3000, error: 6000 };
const TOAST_COLORS = { success: "bg-blue-600", info: "bg-slate-700", error: "bg-rose-600" };
// Số tên tối đa liệt kê trong hộp xác nhận xóa
const DELETE_LIST_LIMIT = 10;

/** @type {Product[]} */
let allProducts = [];
let currentPage = 1;
/** @type {Set<string>} */
let selectedIds = new Set();
/** @type {string[]} */
let pendingDeleteIds = [];
/** @type {Product | null} */
let pendingDetailProduct = null;
let isDeleting = false;
let isSaving = false;
let isLoading = false;
/** @type {number | null} */
let toastTimer = null;
/** @type {Product[]} */
let currentPageProducts = [];
// Dữ liệu form lúc mới mở, để biết người dùng đã sửa gì chưa
let formSnapshot = "";
// Tên trùng mà người dùng đã được cảnh báo; bấm "Lưu" lần nữa với tên này thì vẫn lưu
let acknowledgedDuplicateName = null;
// Dòng cần tô sáng ở lần vẽ bảng kế tiếp (vừa thêm / sửa)
let highlightId = null;

function setStatus(message, isError = false) {
  const el = document.getElementById("admin-status");
  if (!el) return;
  el.textContent = message;
  el.className = isError ? "text-sm text-rose-600" : "text-sm text-slate-600";
}

function showToast(message, type = "success") {
  const toast = document.getElementById("admin-toast");
  if (!toast) return;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }

  toast.textContent = message;
  toast.className = `fixed right-4 top-4 z-[60] max-w-sm rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${TOAST_COLORS[type] || TOAST_COLORS.success}`;
  toast.classList.remove("hidden");

  toastTimer = window.setTimeout(() => {
    toast.classList.add("hidden");
    toastTimer = null;
  }, TOAST_DURATION[type] || TOAST_DURATION.success);
}

// Diễn giải lỗi từ Axios thành thông báo dễ hiểu
function describeApiError(error, fallback) {
  const status = error?.response?.status;
  if (status === 404) {
    return "Sản phẩm không còn tồn tại (có thể đã bị xóa ở nơi khác).";
  }
  if (status === 429) {
    return "MockAPI đang giới hạn số lượt gọi. Vui lòng thử lại sau vài giây.";
  }
  if (!error?.response) {
    return "Không kết nối được tới MockAPI. Kiểm tra mạng rồi thử lại.";
  }
  return `${fallback} (mã lỗi ${status}).`;
}

function isNotFound(error) {
  return error?.response?.status === 404;
}

function getModal() {
  return document.getElementById("product-modal");
}

function getForm() {
  return document.getElementById("product-form");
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
  setDetailText("detail-type", brandLabel(product.type));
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

// ---- Modal thêm / sửa sản phẩm ----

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

function takeFormSnapshot(form) {
  return JSON.stringify(readProductForm(form));
}

function isFormDirty() {
  const form = getForm();
  return Boolean(form) && takeFormSnapshot(form) !== formSnapshot;
}

// Hiện giá đã định dạng dưới ô nhập để dễ soát số 0 (VD: "= 25.990.000 ₫")
function updatePricePreview(value) {
  const el = document.getElementById("price-preview");
  if (!el) return;
  const price = Number(value);
  const show = String(value ?? "").trim() !== "" && Number.isFinite(price) && price > 0;
  el.textContent = show ? `= ${formatVnd(price)}` : "";
  el.classList.toggle("hidden", !show);
}

function setDuplicateWarning(message) {
  const el = document.getElementById("name-duplicate");
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("hidden", !message);
}

function isDiscardConfirmVisible() {
  return !document.getElementById("discard-confirm")?.classList.contains("hidden");
}

function showDiscardConfirm() {
  document.getElementById("discard-confirm")?.classList.remove("hidden");
  document.getElementById("keep-editing-btn")?.focus();
}

function hideDiscardConfirm({ refocus = true } = {}) {
  document.getElementById("discard-confirm")?.classList.add("hidden");
  if (refocus) getForm()?.elements.namedItem("name")?.focus();
}

function openModal(mode, product = null) {
  const modal = getModal();
  const title = document.getElementById("modal-title");
  const form = getForm();
  if (!modal || !form) return;

  isSaving = false;
  setSaveLoading(false);
  title.textContent = mode === "edit" ? "Cập nhật sản phẩm" : "Thêm sản phẩm";
  fillProductForm(form, product);
  updatePricePreview(product?.price);
  clearFormErrors(form);
  setDuplicateWarning("");
  hideDiscardConfirm({ refocus: false });
  acknowledgedDuplicateName = null;
  formSnapshot = takeFormSnapshot(form);

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  trapFocus(modal, {
    // Esc khi đang hỏi "Bỏ thay đổi?" nghĩa là quay lại sửa tiếp
    onEscape: () => (isDiscardConfirmVisible() ? hideDiscardConfirm() : requestCloseModal()),
  });
}

function closeModal() {
  if (isSaving) return;
  const modal = getModal();
  if (!modal) return;
  setSaveLoading(false);
  updateImagePreview("");
  hideDiscardConfirm({ refocus: false });
  setDuplicateWarning("");
  acknowledgedDuplicateName = null;
  formSnapshot = "";
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  releaseFocus();
}

// Đóng form: nếu có thay đổi chưa lưu thì hỏi lại trước
function requestCloseModal() {
  if (isSaving) return;
  if (isFormDirty()) {
    showDiscardConfirm();
    return;
  }
  closeModal();
}

// Tìm trang chứa sản phẩm và tô sáng dòng đó; trả về false nếu sản phẩm đang bị bộ lọc ẩn
function revealProduct(id) {
  const index = getFilteredProducts().findIndex((item) => String(item.id) === String(id));
  if (index < 0) return false;
  currentPage = Math.floor(index / PAGE_SIZE) + 1;
  highlightId = String(id);
  return true;
}

async function handleSubmit(event) {
  event.preventDefault();
  if (isSaving) return;

  const form = event.currentTarget;
  const values = readProductForm(form);
  const { valid, errors } = validateProductForm(values);

  if (!valid) {
    showFormErrors(form, errors)?.focus();
    return;
  }

  // Sửa nhưng không thay đổi gì thì không cần gọi API
  if (values.id && !isFormDirty()) {
    closeModal();
    showToast("Không có thay đổi nào để lưu.", "info");
    return;
  }

  // Trùng tên: cảnh báo một lần, bấm "Lưu" lần nữa thì vẫn lưu
  const duplicate = findDuplicateName(allProducts, values.name, values.id);
  if (duplicate && !isSameName(acknowledgedDuplicateName, values.name)) {
    acknowledgedDuplicateName = values.name;
    setDuplicateWarning(
      `Đã có sản phẩm tên "${duplicate.name}". Bấm "Lưu" lần nữa nếu vẫn muốn lưu.`
    );
    return;
  }

  const payload = new Product(values).toPayload();

  isSaving = true;
  setSaveLoading(true);

  try {
    let toastMessage;
    if (values.id) {
      const updated = await updateProduct(values.id, payload);
      allProducts = allProducts.map((item) =>
        String(item.id) === String(values.id) ? updated : item
      );
      toastMessage = "Đã cập nhật sản phẩm.";
      if (!revealProduct(updated.id)) toastMessage += " (Đang bị ẩn bởi bộ lọc hiện tại.)";
    } else {
      const created = await createProduct(payload);
      // Thêm vào cuối, giống thứ tự MockAPI trả về khi tải lại trang
      allProducts = [...allProducts, created];
      toastMessage = "Đã thêm sản phẩm mới.";
      if (!revealProduct(created.id)) toastMessage += " (Đang bị ẩn bởi bộ lọc hiện tại.)";
    }
    isSaving = false;
    setSaveLoading(false);
    closeModal();
    refreshTable();
    showToast(toastMessage, "success");
  } catch (error) {
    console.error(error);
    isSaving = false;
    setSaveLoading(false);

    // Sản phẩm đã bị xóa ở nơi khác: bỏ khỏi bảng và đóng form
    if (values.id && isNotFound(error)) {
      allProducts = allProducts.filter((item) => String(item.id) !== String(values.id));
      closeModal();
      refreshTable();
    }

    showToast(describeApiError(error, "Lưu sản phẩm thất bại"), "error");
  }
}

// ---- Chọn nhiều & xóa ----

function setDeleteConfirmLoading(loading) {
  const confirmBtn = document.getElementById("confirm-delete-btn");
  if (confirmBtn) {
    confirmBtn.disabled = loading;
    confirmBtn.textContent = loading ? "Đang xóa..." : "Xóa";
  }
  updateBulkToolbar();
}

function updateBulkToolbar() {
  const toolbar = document.getElementById("bulk-actions");
  const countEl = document.getElementById("bulk-selected-count");
  const bulkBtn = document.getElementById("bulk-delete-btn");
  const count = selectedIds.size;
  const onThisPage = currentPageProducts.filter((item) => selectedIds.has(String(item.id))).length;
  const elsewhere = count - onThisPage;

  if (toolbar) {
    toolbar.classList.toggle("hidden", count === 0);
    toolbar.classList.toggle("flex", count > 0);
  }
  // Chừa chỗ ở cuối trang để thanh nổi không che phân trang
  document.getElementById("admin-main")?.classList.toggle("pb-32", count > 0);
  if (countEl) {
    countEl.textContent =
      elsewhere > 0
        ? `Đã chọn ${count} sản phẩm (${elsewhere} ở trang khác)`
        : `Đã chọn ${count} sản phẩm`;
  }
  if (bulkBtn) {
    bulkBtn.disabled = isDeleting || count === 0;
  }
}

function pruneSelectedIds() {
  const existing = new Set(allProducts.map((item) => String(item.id)));
  selectedIds = new Set([...selectedIds].filter((id) => existing.has(id)));
}

function clearSelection() {
  selectedIds.clear();
  refreshTable();
}

function toggleSelect(id, checked) {
  const key = String(id);
  if (checked) selectedIds.add(key);
  else selectedIds.delete(key);
  setRowSelected(document.getElementById("admin-table-body"), key, checked);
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

function renderDeleteList(products) {
  const listEl = document.getElementById("delete-confirm-list");
  if (!listEl) return;

  listEl.replaceChildren();
  if (products.length < 2) {
    listEl.classList.add("hidden");
    return;
  }

  products.slice(0, DELETE_LIST_LIMIT).forEach((product) => {
    const li = document.createElement("li");
    li.textContent = product.name || `#${product.id}`;
    listEl.append(li);
  });

  if (products.length > DELETE_LIST_LIMIT) {
    const more = document.createElement("li");
    more.className = "list-none italic text-slate-500";
    more.textContent = `… và ${products.length - DELETE_LIST_LIMIT} sản phẩm khác`;
    listEl.append(more);
  }

  listEl.classList.remove("hidden");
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

  const products = list.map(
    (id) => allProducts.find((item) => String(item.id) === id) || { id, name: "" }
  );

  if (message) {
    if (list.length === 1) {
      const productName = products[0].name?.trim();
      message.textContent = productName
        ? `Bạn có chắc muốn xóa sản phẩm "${productName}"?`
        : "Bạn có chắc muốn xóa sản phẩm này?";
    } else {
      message.textContent = `Bạn có chắc muốn xóa ${list.length} sản phẩm sau?`;
    }
  }
  renderDeleteList(products);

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
  let firstError = null;
  for (const id of ids) {
    try {
      await deleteProduct(id);
      deletedIds.push(id);
    } catch (error) {
      console.error(error);
      // 404: sản phẩm đã không còn trên MockAPI, coi như đã xóa
      if (isNotFound(error)) {
        deletedIds.push(id);
      } else {
        firstError ??= error;
      }
    }
  }
  const failCount = ids.length - deletedIds.length;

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
    showToast(describeApiError(firstError, "Xóa thất bại"), "error");
  } else {
    showToast(
      `Đã xóa ${deletedIds.length} sản phẩm, ${failCount} thất bại. ${describeApiError(firstError, "Lỗi")}`,
      "error"
    );
  }
}

// ---- Bảng, bộ lọc & tải dữ liệu ----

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

const SORT_ICONS = { ascending: "↑", descending: "↓", none: "↕" };

// Bấm tiêu đề cột: tăng dần → giảm dần → mặc định
function cycleSortByColumn(key) {
  const sortSelect = document.getElementById("sort-select");
  if (!sortSelect) return;
  const current = sortSelect.value;
  sortSelect.value =
    current === `${key}-asc` ? `${key}-desc` : current === `${key}-desc` ? "default" : `${key}-asc`;
  currentPage = 1;
  refreshTable();
}

function syncSortHeaders() {
  const sortMode = document.getElementById("sort-select")?.value || "default";
  document.querySelectorAll("[data-sort-th]").forEach((th) => {
    const key = th.getAttribute("data-sort-th");
    const state =
      sortMode === `${key}-asc` ? "ascending" : sortMode === `${key}-desc` ? "descending" : "none";
    th.setAttribute("aria-sort", state);
    const icon = th.querySelector("[data-sort-icon]");
    if (icon) {
      icon.textContent = SORT_ICONS[state];
      icon.classList.toggle("text-blue-600", state !== "none");
      icon.classList.toggle("text-slate-400", state === "none");
    }
  });
}

// Đổi từ khóa / loại có thể ẩn sản phẩm đã chọn, nên bỏ chọn hết để tránh xóa nhầm
function onFilterChange() {
  selectedIds.clear();
  currentPage = 1;
  refreshTable();
}

function refreshTable() {
  pruneSelectedIds();
  const list = getFilteredProducts();
  const pagination = paginateProducts(list, currentPage, PAGE_SIZE);
  currentPage = pagination.page;
  currentPageProducts = pagination.items;
  const filtersActive = hasActiveFilters();
  syncSortHeaders();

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
    emptyAction:
      pagination.total === 0 && filtersActive
        ? { label: "Xóa bộ lọc", onClick: clearFilters }
        : undefined,
    highlightId,
  });
  highlightId = null;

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

async function loadProducts({ keepPage = false } = {}) {
  if (isLoading) return;
  isLoading = true;

  const reloadBtn = document.getElementById("reload-btn");
  if (reloadBtn) reloadBtn.disabled = true;
  setStatus("Đang tải danh sách...");
  // Lần tải đầu (hoặc sau khi lỗi) chưa có dữ liệu nên hiện khung xương; tải lại thì giữ bảng cũ
  if (!allProducts.length) renderAdminTableSkeleton(document.getElementById("admin-table-body"));

  try {
    allProducts = await getProducts();
    if (!keepPage) currentPage = 1;
    refreshTable();
  } catch (error) {
    console.error(error);
    const message = describeApiError(error, "Không tải được dữ liệu từ MockAPI");
    setStatus(message, true);
    renderAdminTable(document.getElementById("admin-table-body"), [], {
      onEdit: () => {},
      onDelete: () => {},
      onDetail: () => {},
      emptyMessage: message,
      emptyAction: { label: "Thử lại", onClick: () => loadProducts({ keepPage }) },
    });
    renderPagination(
      document.getElementById("admin-pagination"),
      { page: 1, totalPages: 1 },
      { onPageChange: () => {} }
    );
  } finally {
    isLoading = false;
    if (reloadBtn) reloadBtn.disabled = false;
  }
}

function bindEvents() {
  document
    .getElementById("open-create-btn")
    ?.addEventListener("click", () => openModal("create"));

  document
    .getElementById("close-modal-btn")
    ?.addEventListener("click", requestCloseModal);
  document
    .getElementById("cancel-modal-btn")
    ?.addEventListener("click", requestCloseModal);
  document
    .getElementById("keep-editing-btn")
    ?.addEventListener("click", () => hideDiscardConfirm());
  document
    .getElementById("discard-changes-btn")
    ?.addEventListener("click", closeModal);

  getModal()?.addEventListener("click", (event) => {
    if (event.target === getModal()) requestCloseModal();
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
    .getElementById("clear-selection-btn")
    ?.addEventListener("click", clearSelection);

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

  document.getElementById("search-input")?.addEventListener("input", onFilterChange);
  document.getElementById("type-filter")?.addEventListener("change", onFilterChange);
  document.getElementById("sort-select")?.addEventListener("change", () => {
    currentPage = 1;
    refreshTable();
  });
  document.querySelectorAll("[data-sort-key]").forEach((button) => {
    button.addEventListener("click", () => cycleSortByColumn(button.getAttribute("data-sort-key")));
  });

  document
    .getElementById("reload-btn")
    ?.addEventListener("click", () => loadProducts({ keepPage: true }));

  const imgInput = document.getElementById("img");
  imgInput?.addEventListener("input", () => {
    updateImagePreview(imgInput.value);
  });
  imgInput?.addEventListener("change", () => {
    updateImagePreview(imgInput.value);
  });

  const form = getForm();
  // Ẩn lỗi của ô ngay khi người dùng sửa lại ô đó
  form?.addEventListener("input", (event) => {
    const field = event.target?.name;
    if (!FORM_FIELDS.includes(field)) return;
    clearFieldError(form, field);
    if (field === "price") updatePricePreview(event.target.value);
    if (field === "name") {
      setDuplicateWarning("");
      acknowledgedDuplicateName = null;
    }
  });
  form?.addEventListener("submit", handleSubmit);
}

function init() {
  renderHeader(document.getElementById("app-header"));
  bindEvents();
  loadProducts();
}

init();
