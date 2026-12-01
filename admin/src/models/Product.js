export class Product {
  constructor({
    id,
    name,
    price,
    screen,
    backCamera,
    frontCamera,
    img,
    desc,
    type,
  }) {
    this.id = id;
    this.name = name;
    this.price = Number(price);
    this.screen = screen;
    this.backCamera = backCamera;
    this.frontCamera = frontCamera;
    this.img = img;
    this.desc = desc;
    this.type = type;
  }

  static fromApi(raw) {
    return new Product(raw);
  }

  toPayload() {
    return {
      name: this.name,
      price: this.price,
      screen: this.screen,
      backCamera: this.backCamera,
      frontCamera: this.frontCamera,
      img: this.img,
      desc: this.desc,
      type: this.type,
    };
  }
}
