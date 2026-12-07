
const TOAST_STYLES = {
    success: "bg-emerald-600",
    error: "bg-rose-600",
    info: "bg-blue-600",
};

let toastTimer = null;

// Hiển thị thông báo ngắn ở góc màn hình
export const showToast = (message, type = "success") => {
    const toast = document.getElementById("user-toast");

    if (!toast) return;

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `fixed right-4 top-4 z-[60] max-w-sm rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${TOAST_STYLES[type] || TOAST_STYLES.success}`;

    toastTimer = setTimeout(() => {
        toast.classList.add("hidden");
    }, 3500);
};
