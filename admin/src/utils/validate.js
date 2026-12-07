import { formatVnd } from "../../../shared/utils/format.js";

const REQUIRED_FIELDS = [
  "name",
  "price",
  "screen",
  "backCamera",
  "frontCamera",
  "img",
  "desc",
  "type",
];

// Giá điện thoại hợp lệ (VND, số nguyên)
export const PRICE_MIN = 1000;
export const PRICE_MAX = 500000000;

export function validateProductForm(values) {
  const errors = {};

  for (const field of REQUIRED_FIELDS) {
    const value = values[field];
    if (value === undefined || value === null || String(value).trim() === "") {
      errors[field] = "Trường này là bắt buộc.";
    }
  }

  if (!errors.price) {
    const raw = String(values.price).trim();
    const price = Number(raw);
    if (!/^\d+$/.test(raw)) {
      errors.price = "Giá phải là số nguyên (VND, không có phần lẻ).";
    } else if (price < PRICE_MIN || price > PRICE_MAX) {
      errors.price = `Giá phải từ ${formatVnd(PRICE_MIN)} đến ${formatVnd(PRICE_MAX)}.`;
    }
  }

  if (!errors.type) {
    const type = String(values.type).toLowerCase();
    if (type !== "samsung" && type !== "iphone") {
      errors.type = "Type phải là samsung hoặc iphone.";
    }
  }

  if (!errors.img) {
    const img = String(values.img).trim();
    try {
      const url = new URL(img);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.img = "URL ảnh phải bắt đầu bằng http hoặc https.";
      }
    } catch {
      errors.img = "URL ảnh không hợp lệ.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function normalizeName(name) {
  return String(name ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// Sản phẩm khác (không tính sản phẩm đang sửa) có cùng tên, không phân biệt hoa thường / khoảng trắng thừa
export function findDuplicateName(products, name, currentId) {
  const key = normalizeName(name);
  if (!key) return null;
  return (
    products.find(
      (product) =>
        String(product.id) !== String(currentId) &&
        normalizeName(product.name) === key
    ) || null
  );
}

export function isSameName(a, b) {
  return normalizeName(a) === normalizeName(b);
}
