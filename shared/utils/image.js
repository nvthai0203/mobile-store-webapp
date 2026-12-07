import { PLACEHOLDER_IMG } from "../config/api.js";

// Chỉ dùng URL http/https, còn lại trả về ảnh mặc định
export function resolveImg(img) {
  const url = String(img || "").trim();
  return /^https?:\/\//i.test(url) ? url : PLACEHOLDER_IMG;
}
