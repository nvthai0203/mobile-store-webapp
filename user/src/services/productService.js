
import { BASE_URL } from "../config/api.js";
import { Product } from "../models/Product.js";

// Lấy danh sách sản phẩm từ API
export const getProducts = async () => {
    try {
        const response = await axios.get(BASE_URL);

        const products = response.data.map((item) => {
            return new Product(
                item.id,
                item.name,
                item.price,
                item.screen,
                item.backCamera,
                item.frontCamera,
                item.img,
                item.desc,
                item.type
            );
        });

        return products;
    } catch (error) {
        console.error("Lỗi lấy danh sách sản phẩm:", error);
        throw error;
    }
};
