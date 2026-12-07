
import { renderLayout } from "./ui/layout.js";
import { getProducts } from "./services/productService.js";
import { renderProducts, renderProductSkeletons, renderProductsError } from "./ui/productList.js";
import { renderCart, setupCartUndo } from "./ui/cartView.js";
import { setupCartDrawer } from "./ui/cartDrawer.js";
import { setupProductDetail } from "./ui/productDetail.js";
import { setupCheckout } from "./checkout/checkout.js";
import { syncCartWithProducts } from "./store/cart.js";
import { showToast } from "./ui/toast.js";

// Lưu toàn bộ danh sách sản phẩm
let allProducts = [];
let isLoaded = false;

// Bộ lọc hiện tại
let selectedType = "all";

// Hiển thị trạng thái tải / lỗi / số kết quả
const setStatus = (message, isError = false) => {
    const status = document.getElementById("product-status");

    if (!status) return;

    status.textContent = message;
    status.className = isError
        ? "mb-4 text-sm text-rose-600"
        : "mb-4 text-sm text-slate-500";
};

// Bỏ dấu tiếng Việt và viết thường để tìm "dien thoai" vẫn ra "Điện thoại"
const normalizeText = (value) => {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
};

const getKeyword = () => document.getElementById("search-input").value;

const getSortMode = () => document.getElementById("sort-select").value;

// Đang lọc theo hãng hoặc từ khóa (sắp xếp không làm thay đổi số kết quả)
const hasActiveFilters = () => {
    return selectedType !== "all" || normalizeText(getKeyword()) !== "";
};

const sortProducts = (products, sortMode) => {
    const list = [...products];

    if (sortMode === "price-asc") {
        list.sort((a, b) => a.price - b.price);
    } else if (sortMode === "price-desc") {
        list.sort((a, b) => b.price - a.price);
    } else if (sortMode === "name-asc") {
        list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "vi"));
    }

    return list;
};

// Lọc theo hãng (không phân biệt hoa thường), tìm theo tên, rồi sắp xếp
const getFilteredProducts = () => {
    const keyword = normalizeText(getKeyword());

    const filtered = allProducts.filter((product) => {
        const type = String(product.type || "").trim().toLowerCase();
        const matchesType = selectedType === "all" || type === selectedType;
        const matchesKeyword = !keyword || normalizeText(product.name).includes(keyword);

        return matchesType && matchesKeyword;
    });

    return sortProducts(filtered, getSortMode());
};

const setSelectedType = (type) => {
    selectedType = type;

    document.querySelectorAll("#type-filter [data-type]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.type === type));
    });
};

const clearFilters = () => {
    document.getElementById("search-input").value = "";
    document.getElementById("sort-select").value = "default";
    setSelectedType("all");
    renderFilteredProducts();
};

const renderFilteredProducts = () => {
    if (!isLoaded) return;

    const products = getFilteredProducts();

    if (allProducts.length === 0) {
        renderProducts(products, { emptyMessage: "Chưa có sản phẩm nào." });
        setStatus("");
        return;
    }

    renderProducts(products, {
        emptyMessage: "Không tìm thấy sản phẩm phù hợp.",
        onClearFilters: clearFilters,
    });

    setStatus(
        hasActiveFilters()
            ? `Tìm thấy ${products.length} / ${allProducts.length} sản phẩm`
            : `${allProducts.length} sản phẩm`
    );
};

// Cập nhật giỏ hàng theo dữ liệu mới nhất và báo cho khách nếu có thay đổi
const syncCart = () => {
    const { removedNames, hasPriceChange } = syncCartWithProducts(allProducts);

    renderCart();

    if (removedNames.length > 0) {
        showToast(
            `Đã bỏ khỏi giỏ hàng sản phẩm không còn bán: ${removedNames.join(", ")}`,
            "info"
        );
    } else if (hasPriceChange) {
        showToast("Giá một số sản phẩm trong giỏ hàng đã được cập nhật.", "info");
    }
};

// Lấy danh sách sản phẩm từ API
const fetchProducts = async () => {
    setStatus("Đang tải danh sách sản phẩm...");
    renderProductSkeletons();

    try {
        allProducts = await getProducts();
        isLoaded = true;

        renderFilteredProducts();
        syncCart();
    } catch (error) {
        console.error("Lỗi:", error);
        setStatus("Không tải được danh sách sản phẩm.", true);
        renderProductsError(fetchProducts);
    }
};

const setupFilters = () => {
    document.getElementById("type-filter").addEventListener("click", (event) => {
        const button = event.target.closest("[data-type]");

        if (!button) return;

        setSelectedType(button.dataset.type);
        renderFilteredProducts();
    });

    document.getElementById("search-input")
        .addEventListener("input", renderFilteredProducts);

    document.getElementById("sort-select")
        .addEventListener("change", renderFilteredProducts);
};

// Khởi chạy chương trình
document.addEventListener("DOMContentLoaded", () => {
    // Khởi tạo giao diện
    renderLayout();

    // Giỏ hàng và thanh toán dùng LocalStorage nên không phụ thuộc vào API
    renderCart();
    setupCartUndo();
    setupCartDrawer();
    setupProductDetail();
    setupCheckout();
    setupFilters();

    fetchProducts();
});
