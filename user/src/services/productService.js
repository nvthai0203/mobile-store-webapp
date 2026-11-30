import { BASE_URL } from "../config/api.js";
import { Product } from "../models/Product.js";

export async function getProducts() {
  const { data } = await axios.get(BASE_URL);
  return (data || []).map((item) => Product.fromApi(item));
}
