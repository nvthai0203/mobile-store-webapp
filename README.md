# Mobile Store Webapp

Website bán điện thoại (static) với trang khách (`user/`) và trang quản trị (`admin/`), dùng MockAPI, Tailwind CDN và Axios CDN.

## Cấu trúc

```text
mobile-store-webapp/
├── index.html                     # Trang điều hướng → user/ hoặc admin/
├── README.md
├── requirement.md
├── .gitignore
│
├── user/                          # Trang bán hàng (khách)
│   ├── index.html                 # Tailwind CDN + Axios CDN
│   └── src/
│       ├── style.css
│       ├── main.js                # Entry storefront
│       ├── config/
│       │   └── api.js             # BASE_URL MockAPI
│       ├── models/
│       │   ├── Product.js
│       │   └── CartItem.js
│       ├── services/
│       │   ├── productService.js  # GET danh sách
│       │   └── cartStorage.js     # localStorage giỏ hàng
│       ├── store/
│       │   └── cart.js            # Logic giỏ hàng
│       ├── utils/
│       │   └── format.js          # Format tiền VND
│       └── ui/
│           ├── layout.js
│           ├── productList.js     # List + filter type
│           └── cartView.js        # renderCart, +/-, xóa, thanh toán
│
└── admin/                         # Trang quản trị
    ├── index.html                 # Tailwind CDN + Axios CDN
    ├── docs/
    │   ├── README.md              # Endpoints MockAPI
    │   ├── product.schema.md      # Schema Product
    │   └── sample-products.json
    └── src/
        ├── style.css
        ├── main.js                # Entry admin
        ├── config/
        │   └── api.js
        ├── models/
        │   └── Product.js
        ├── services/
        │   └── productService.js  # CRUD Axios
        ├── utils/
        │   ├── format.js
        │   └── validate.js        # Validation form
        └── ui/
            ├── layout.js
            └── adminTable.js      # Bảng + form + search/sort
```


## Phân công công việc

| Người | Folder | Việc chính |
|-------|--------|------------|
| Anh Đạo | `user/` | List, filter type, giỏ hàng, localStorage, thanh toán |
| Thái | `admin/` | CRUD Axios, validation, search, sort + `admin/docs` |

## API

- Base: `https://6afc40c6892984c4494b3637.mockapi.io/api/Product`
- Schema: xem [`admin/docs/product.schema.md`](admin/docs/product.schema.md)

## Lưu ý

- Ảnh MockAPI mặc định có thể không phải URL hợp lệ → UI dùng ảnh placeholder khi cần.
- Form admin yêu cầu `img` là URL `http`/`https` hợp lệ.
