
import { renderLayout } from "./ui/layout.js";
import { getProducts } from "./services/productService.js";
import { renderProducts } from "./ui/productList.js";
import { renderCart } from "./ui/cartView.js";
import { setupCheckout } from "./checkout/checkout.js";

// Lưu toàn bộ danh sách sản phẩm
let allProducts = [];

// Lấy danh sách sản phẩm từ API
const fetchProducts = async () => {
    try {
        // Khởi tạo giao diện
        renderLayout();

        // Lấy sản phẩm từ API
        allProducts = await getProducts();

        // Hiển thị danh sách sản phẩm
        renderProducts(allProducts);

        // Hiển thị giỏ hàng đã lưu
        renderCart();

        // Khởi tạo chức năng thanh toán
        setupCheckout();

        // Xử lý bộ lọc sản phẩm
        const typeFilter = document.getElementById("type-filter");

        typeFilter.addEventListener("change", () => {
            const selectedType = typeFilter.value;

            let filteredProducts = [];

            if (selectedType === "all") {
                filteredProducts = allProducts;
            } else {
                filteredProducts = allProducts.filter((product) => {
                    return product.type === selectedType;
                });
            }

            renderProducts(filteredProducts);
        });

    } catch (error) {
        console.error("Lỗi:", error);
    }
};

// Khởi chạy chương trình
document.addEventListener("DOMContentLoaded", () => {
    fetchProducts();
});
