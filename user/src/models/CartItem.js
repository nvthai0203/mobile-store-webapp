
export class CartItem {
    constructor(product, quantity = 1) {
        this.id = product.id;
        this.name = product.name;
        this.price = Number(product.price) || 0;
        this.img = product.img;
        this.quantity = quantity;
    }
}
