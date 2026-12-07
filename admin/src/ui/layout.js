export function renderHeader(container) {
  if (!container) return;
  container.className = "sticky top-0 z-30";
  const linkClass =
    "inline-flex h-11 items-center whitespace-nowrap rounded-lg px-3 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
  container.innerHTML = `
    <header class="border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <a href="../index.html" class="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg text-base font-bold sm:text-lg tracking-tight text-blue-700 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          Mobile Store
          <span class="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">Quản trị</span>
        </a>
        <nav class="-mr-3 flex items-center gap-1 text-sm font-medium" aria-label="Điều hướng chính">
          <a href="../index.html" class="${linkClass} max-sm:hidden">Trang chủ</a>
          <a href="../user/index.html" class="${linkClass}">Mua hàng</a>
        </nav>
      </div>
    </header>
  `;
}