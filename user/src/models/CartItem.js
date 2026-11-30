export class CartItem {
  constructor({ id, name, price, img, type, quantity = 1 }) {
    this.id = id;
    this.name = name;
    this.price = Number(price);
    this.img = img;
    this.type = type;
    this.quantity = Number(quantity);
  }

  static fromProduct(product, quantity = 1) {
    return new CartItem({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      type: product.type,
      quantity,
    });
  }

  get lineTotal() {
    return this.price * this.quantity;
  }
}
