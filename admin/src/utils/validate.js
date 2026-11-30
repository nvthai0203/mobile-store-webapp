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

export function validateProductForm(values) {
  const errors = {};

  for (const field of REQUIRED_FIELDS) {
    const value = values[field];
    if (value === undefined || value === null || String(value).trim() === "") {
      errors[field] = "Trường này là bắt buộc.";
    }
  }

  if (!errors.price) {
    const price = Number(values.price);
    if (!Number.isFinite(price) || price <= 0) {
      errors.price = "Giá phải là số lớn hơn 0.";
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
    if (img.includes("://")) {
      try {
        const url = new URL(img);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          errors.img = "URL ảnh phải bắt đầu bằng http hoặc https.";
        }
      } catch {
        errors.img = "URL ảnh không hợp lệ.";
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
