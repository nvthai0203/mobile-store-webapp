export function formatVnd(value) {
  const amount = Number(value) || 0;
  return (
    new Intl.NumberFormat("vi-VN", {
      style: "decimal",
      maximumFractionDigits: 0,
    }).format(amount) + " ₫"
  );
}
