
export const renderLayout = () => {
    const appHeader = document.getElementById("app-header");

    appHeader.innerHTML = `
        <header class="bg-blue-700 text-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-5 flex justify-between items-center">

                <h1 class="text-2xl font-bold">
                    PHONE STORE
                </h1>

                <button
                    id="btn-cart"
                    class="bg-white text-blue-700 px-5 py-2 rounded-lg font-semibold hover:bg-gray-100"
                >
                    🛒 Giỏ hàng
<span id="cart-count"
    class="bg-red-600 text-white text-xs font-bold rounded-full px-2 py-1">
    0
</span>
                </button>

            </div>
        </header>
    `;

    const btnCart = document.getElementById("btn-cart");
    const cartSection = document.getElementById("cart-section");

    btnCart.addEventListener("click", () => {
        cartSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
};
