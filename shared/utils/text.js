// Bỏ dấu tiếng Việt và viết thường để so khớp tìm kiếm, ví dụ: "Điện thoại" -> "dien thoai"
export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}
