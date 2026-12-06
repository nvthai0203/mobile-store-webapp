const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "decimal",
  maximumFractionDigits: 0,
});

// Định dạng tiền VND, ví dụ: 41490000 -> "41.490.000 ₫"
export function formatVnd(value) {
  const amount = Number(value) || 0;
  return `${vndFormatter.format(amount)} ₫`;
}
