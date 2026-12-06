
import { BASE_URL } from "../../../shared/config/api.js";
import { Product } from "../../../shared/models/Product.js";

// Lấy danh sách sản phẩm từ API
export const getProducts = async () => {
    try {
        const response = await axios.get(BASE_URL);

        return (response.data || []).map((item) => Product.fromApi(item));
    } catch (error) {
        console.error("Lỗi lấy danh sách sản phẩm:", error);
        throw error;
    }
};
