export function renderHeader(container) {
  if (!container) return;
  container.innerHTML = `
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="../index.html" class="text-lg font-bold tracking-tight text-blue-700 hover:text-blue-600">
          Mobile Store Admin
        </a>
        <nav class="flex items-center gap-4 text-sm font-medium">
          <a href="../index.html" class="text-slate-600 hover:text-slate-900">Trang chủ</a>
          <a href="../user/index.html" class="text-slate-600 hover:text-slate-900">Mua hàng</a>
        </nav>
      </div>
    </header>
  `;
}
