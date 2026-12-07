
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

    // Tên tối đa 2 dòng (luôn giữ chỗ 2 dòng) và nút luôn nằm đáy thẻ
    // để giá và nút "Thêm vào giỏ hàng" thẳng hàng giữa các thẻ
    return `
        <div class="flex flex-col rounded-xl bg-white p-4 shadow-md transition-shadow hover:shadow-lg">
            <img
                src="${escapeHtml(resolveImg(product.img))}"
                alt="${safeName}"
                loading="lazy"
                data-detail-id="${safeId}"
                class="mb-4 h-48 w-full cursor-pointer object-contain"
            />

            <h3 class="min-h-14 text-lg font-bold leading-7 text-slate-900">
                <button
                    type="button"
                    data-detail-id="${safeId}"
                    title="${safeName}"
                    class="flex min-h-14 w-full items-start rounded text-left hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <span class="line-clamp-2">${safeName}</span>
                </button>
            </h3>

            <p class="mt-2 text-xl font-bold text-rose-600">
                ${formatVnd(product.price)}
            </p>

            <p class="mt-2 line-clamp-1 text-sm text-slate-600">
                <span class="text-slate-500">Màn hình:</span>
                ${escapeHtml(product.screen)}
            </p>

            <p class="mt-1 line-clamp-2 text-sm text-slate-500">
                ${escapeHtml(product.desc)}
            </p>

            <div class="mt-auto pt-4">
                <button
                    type="button"
                    data-product-id="${safeId}"
                    class="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                    Thêm vào giỏ hàng
                </button>
            </div>
        </div>
    `;
};

const SKELETON_COUNT = 8;

const SKELETON_BAR = "animate-pulse rounded bg-slate-200 motion-reduce:animate-none";

// Khung xương giữ chỗ trong lúc tải để bố cục không bị giật
export const renderProductSkeletons = () => {
    const productList = document.getElementById("product-list");

    productList.setAttribute("aria-busy", "true");
    productList.onclick = null;
    productList.innerHTML = Array.from({ length: SKELETON_COUNT }, () => `
        <div class="flex flex-col rounded-xl bg-white p-4 shadow-md" aria-hidden="true">
            <div class="mb-4 h-48 ${SKELETON_BAR}"></div>
            <div class="h-5 w-11/12 ${SKELETON_BAR}"></div>
            <div class="mt-2 h-5 w-2/3 ${SKELETON_BAR}"></div>
            <div class="mt-4 h-6 w-1/2 ${SKELETON_BAR}"></div>
            <div class="mt-3 h-4 w-3/4 ${SKELETON_BAR}"></div>
            <div class="mt-2 h-4 w-full ${SKELETON_BAR}"></div>
            <div class="mt-4 h-11 ${SKELETON_BAR}"></div>
        </div>
    `).join("");
};

// Báo lỗi tải sản phẩm kèm nút "Thử lại"
export const renderProductsError = (onRetry) => {
    const productList = document.getElementById("product-list");

    productList.removeAttribute("aria-busy");
    productList.innerHTML = `
        <div class="col-span-full rounded-xl bg-white p-8 text-center shadow-sm">
            <p class="font-medium text-slate-900">Rất tiếc, đã có lỗi kết nối</p>
            <p class="mt-1 text-sm text-slate-500">Vui lòng kiểm tra kết nối mạng rồi thử lại.</p>
            <button
                type="button"
                data-retry
                class="mt-4 h-11 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
                Thử lại
            </button>
        </div>
    `;

    productList.onclick = (event) => {
        if (event.target.closest("[data-retry]")) {
            onRetry?.();
        }
    };
};

export const renderProducts = (
    products,
    { emptyMessage = "Không có sản phẩm phù hợp.", onClearFilters } = {}
) => {
    const productList = document.getElementById("product-list");

    productList.removeAttribute("aria-busy");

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
