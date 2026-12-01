import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "./services/productService.js";
import { validateProductForm } from "./utils/validate.js";
import { renderHeader } from "./ui/layout.js";
import {
  clearFormErrors,
  fillProductForm,
  readProductForm,
  renderAdminTable,
  searchProducts,
  showFormErrors,
  sortProducts,
} from "./ui/adminTable.js";

/** @type {import('./models/Product.js').Product[]} */
let allProducts = [];

function setStatus(message, isError = false) {
  const el = document.getElementById("admin-status");
  if (!el) return;
  el.textContent = message;
  el.className = isError
    ? "mb-3 text-sm text-rose-600"
    : "mb-3 text-sm text-slate-500";
}

function getModal() {
  return document.getElementById("product-modal");
}

function openModal(mode, product = null) {
  const modal = getModal();
  const title = document.getElementById("modal-title");
  const form = document.getElementById("product-form");
  if (!modal || !form) return;

  title.textContent = mode === "edit" ? "Cập nhật sản phẩm" : "Thêm sản phẩm";
  fillProductForm(form, product);
  clearFormErrors(form);
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal() {
  const modal = getModal();
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function refreshTable() {
  const keyword = document.getElementById("search-input")?.value || "";
  const sortMode = document.getElementById("sort-select")?.value || "default";
  let list = searchProducts(allProducts, keyword);
  list = sortProducts(list, sortMode);

  renderAdminTable(document.getElementById("admin-table-body"), list, {
    onEdit: (product) => openModal("edit", product),
    onDelete: async (id) => {
      if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
      try {
        await deleteProduct(id);
        allProducts = allProducts.filter(
          (item) => String(item.id) !== String(id)
        );
        refreshTable();
        setStatus("Đã xóa sản phẩm.");
      } catch (error) {
        console.error(error);
        setStatus("Xóa thất bại. Thử lại sau.", true);
      }
    },
  });

  setStatus(`Hiển thị ${list.length} / ${allProducts.length} sản phẩm`);
}

async function loadProducts() {
  setStatus("Đang tải danh sách...");
  try {
    allProducts = await getProducts();
    refreshTable();
  } catch (error) {
    console.error(error);
    setStatus("Không tải được dữ liệu từ MockAPI.", true);
    renderAdminTable(document.getElementById("admin-table-body"), [], {
      onEdit: () => {},
      onDelete: () => {},
    });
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
    .getElementById("search-input")
    ?.addEventListener("input", () => refreshTable());
  document
    .getElementById("sort-select")
    ?.addEventListener("change", () => refreshTable());

  document
    .getElementById("product-form")
    ?.addEventListener("submit", async (event) => {
      event.preventDefault();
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

      try {
        if (values.id) {
          const updated = await updateProduct(values.id, payload);
          allProducts = allProducts.map((item) =>
            String(item.id) === String(values.id) ? updated : item
          );
          setStatus("Đã cập nhật sản phẩm.");
        } else {
          const created = await createProduct(payload);
          allProducts = [created, ...allProducts];
          setStatus("Đã thêm sản phẩm mới.");
        }
        closeModal();
        refreshTable();
      } catch (error) {
        console.error(error);
        setStatus("Lưu sản phẩm thất bại.", true);
      }
    });
}

function init() {
  renderHeader(document.getElementById("app-header"));
  bindEvents();
  loadProducts();
}

init();
