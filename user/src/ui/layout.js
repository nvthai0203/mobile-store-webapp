
import { cartIcon } from "./icons.js";

export const renderLayout = () => {
    const appHeader = document.getElementById("app-header");

    appHeader.innerHTML = `
        <header class="bg-blue-700 text-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center gap-4 sm:px-6 lg:px-8">

                <a href="../index.html" class="inline-flex h-11 items-center whitespace-nowrap rounded text-xl font-bold hover:text-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-2xl">
                    PHONE STORE
                </a>

                <nav class="flex items-center gap-4">
                    <a href="../index.html" class="hidden h-11 items-center rounded px-1 text-sm font-medium text-blue-100 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:inline-flex">
                        Trang chủ
                    </a>

                    <button
                        id="btn-cart"
                        type="button"
                        aria-controls="cart-drawer"
                        aria-expanded="false"
                        class="flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-white px-3 font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700 sm:px-4"
                    >
                        ${cartIcon("h-5 w-5")}
                        <span class="sr-only sm:not-sr-only">Giỏ hàng</span>
                        <span
                            id="cart-count"
                            class="inline-block min-w-6 rounded-full bg-rose-600 px-2 py-0.5 text-center text-xs font-bold text-white"
                        >
                            0
                        </span>
                    </button>
                </nav>

            </div>
        </header>
    `;
};
