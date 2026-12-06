import { BASE_URL } from "../../../shared/config/api.js";
import { Product } from "../../../shared/models/Product.js";

export async function getProducts() {
  const { data } = await axios.get(BASE_URL);
  return (data || []).map((item) => Product.fromApi(item));
}

export async function createProduct(payload) {
  const { data } = await axios.post(BASE_URL, payload);
  return Product.fromApi(data);
}

export async function updateProduct(id, payload) {
  const { data } = await axios.put(`${BASE_URL}/${id}`, payload);
  return Product.fromApi(data);
}

export async function deleteProduct(id) {
  await axios.delete(`${BASE_URL}/${id}`);
}
