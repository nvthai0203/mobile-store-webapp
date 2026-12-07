
import { addProductToCart } from "./addToCart.js";
import { openProductDetail } from "./productDetail.js";
import { escapeHtml } from "../../../shared/utils/escapeHtml.js";
import { formatVnd } from "../../../shared/utils/format.js";
import { PLACEHOLDER_IMG } from "../../../shared/config/api.js";
import { resolveImg } from "../../../shared/utils/image.js";

const renderEmptyState = (productList, emptyMessage, onClearFilters) => {
    productList.innerHTML = `
        <div class="col-span-full rounded-xl bg-white p-8 text-center shadow-sm">
            <p class="text-slate-500">${escapeHtml(emptyMessage)}</p>
            ${onClearFilters ? `
                <button
                    type="button"
                    data-clear-filters
                    class="mt-4 h-11 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    Xóa bộ lọc
                </button>
            ` : ""}
        </div>
    `;

    productList.onclick = (event) => {
        if (event.target.closest("[data-clear-filters]")) {
            onClearFilters?.();
        }
    };
};

const renderProductCard = (product) => {
    const safeId = escapeHtml(product.id);
    const safeName = escapeHtml(product.name);

    return `
        <div class="rounded-xl bg-white p-4 shadow-md transition-shadow hover:shadow-lg">
            <img
                src="${escapeHtml(resolveImg(product.img))}"
                alt="${safeName}"
                loading="lazy"
                data-detail-id="${safeId}"
                class="mb-4 h-48 w-full cursor-pointer object-contain"
            />

            <h3 class="text-lg font-bold text-slate-900">
                <button
                    type="button"
                    data-detail-id="${safeId}"
                    class="rounded text-left hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    ${safeName}
                </button>
            </h3>

            <p class="mt-2 text-xl font-bold text-rose-600">
                ${formatVnd(product.price)}
            </p>

            <p class="mt-2 text-sm text-slate-500">
                ${escapeHtml(product.screen)}
            </p>

            <p class="text-sm text-slate-500">
                ${escapeHtml(product.desc)}
            </p>

            <button
                type="button"
                data-product-id="${safeId}"
                class="mt-4 w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
                Thêm vào giỏ hàng
            </button>
        </div>
    `;
};

export const renderProducts = (
    products,
    { emptyMessage = "Không có sản phẩm phù hợp.", onClearFilters } = {}
) => {
    const productList = document.getElementById("product-list");

    if (products.length === 0) {
        renderEmptyState(productList, emptyMessage, onClearFilters);
        return;
    }

    productList.innerHTML = products.map(renderProductCard).join("");

    // Ảnh lỗi (link hỏng) thì thay bằng ảnh mặc định
    productList.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => {
            img.src = PLACEHOLDER_IMG;
        }, { once: true });
    });

    const findProduct = (id) => products.find((item) => String(item.id) === id);

    productList.onclick = (event) => {
        const addButton = event.target.closest("[data-product-id]");

        if (addButton) {
            const product = findProduct(addButton.dataset.productId);

            if (product) addProductToCart(product, addButton);
            return;
        }

        // Bấm vào ảnh hoặc tên sản phẩm để xem chi tiết
        const detailTrigger = event.target.closest("[data-detail-id]");

        if (detailTrigger) {
            const product = findProduct(detailTrigger.dataset.detailId);

            if (product) openProductDetail(product);
        }
    };
};
