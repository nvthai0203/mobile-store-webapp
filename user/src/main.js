
import { renderLayout } from "./ui/layout.js";
import { getProducts } from "./services/productService.js";
import { renderProducts } from "./ui/productList.js";
import { renderCart } from "./ui/cartView.js";
import { setupCartDrawer } from "./ui/cartDrawer.js";
import { setupCheckout } from "./checkout/checkout.js";
import { syncCartWithProducts } from "./store/cart.js";
import { showToast } from "./ui/toast.js";

// Lưu toàn bộ danh sách sản phẩm
let allProducts = [];

// Hiển thị trạng thái tải / lỗi danh sách sản phẩm
const setStatus = (message, isError = false) => {
    const status = document.getElementById("product-status");

    if (!status) return;

    status.textContent = message;
    status.className = isError
        ? "mb-4 text-sm text-rose-600"
        : "mb-4 text-sm text-slate-500";
};

// Lọc sản phẩm theo loại đang chọn (không phân biệt hoa thường)
const getFilteredProducts = () => {
    const selectedType = document.getElementById("type-filter").value;

    if (selectedType === "all") {
        return allProducts;
    }

    return allProducts.filter((product) => {
        return String(product.type || "").trim().toLowerCase() === selectedType;
    });
};

const renderFilteredProducts = () => {
    const emptyMessage = allProducts.length === 0
        ? "Chưa có sản phẩm nào."
        : "Không có sản phẩm phù hợp với bộ lọc.";

    renderProducts(getFilteredProducts(), emptyMessage);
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

    try {
        allProducts = await getProducts();

        renderFilteredProducts();
        syncCart();
        setStatus("");
    } catch (error) {
        console.error("Lỗi:", error);
        setStatus("Không tải được danh sách sản phẩm. Vui lòng thử lại sau.", true);
    }
};

// Khởi chạy chương trình
document.addEventListener("DOMContentLoaded", () => {
    // Khởi tạo giao diện
    renderLayout();

    // Giỏ hàng và thanh toán dùng LocalStorage nên không phụ thuộc vào API
    renderCart();
    setupCartDrawer();
    setupCheckout();

    // Xử lý bộ lọc sản phẩm
    document.getElementById("type-filter").addEventListener("change", () => {
        renderFilteredProducts();
    });

    fetchProducts();
});
