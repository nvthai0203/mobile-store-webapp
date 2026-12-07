# Mobile Store Webapp

Website bán điện thoại (static) với trang khách (`user/`) và trang quản trị (`admin/`), dùng MockAPI, Tailwind CDN và Axios CDN.

## Cách chạy

Dự án dùng ES module nên **không mở trực tiếp file `index.html`** (`file://` sẽ bị chặn import). Hãy chạy một static server tại **thư mục gốc** (để `user/` và `admin/` import được `shared/`), ví dụ:

```bash
npx serve .
# hoặc
python -m http.server 5500
```

Sau đó mở `http://localhost:<port>/`. Có thể dùng extension Live Server của VS Code (mở từ thư mục gốc).

## Cấu trúc

```text
mobile-store-webapp/
├── index.html                     # Trang điều hướng → user/ hoặc admin/
├── README.md
├── .editorconfig                  # Quy ước định dạng code
├── .gitignore
│
├── shared/                        # Code dùng chung cho user/ và admin/
│   ├── config/
│   │   └── api.js                 # BASE_URL MockAPI + ảnh placeholder
│   ├── models/
│   │   └── Product.js             # Product.fromApi(), toPayload()
│   └── utils/
│       ├── escapeHtml.js          # Escape HTML chống XSS
│       ├── format.js              # formatVnd() – format tiền VND
│       ├── image.js               # resolveImg() – URL ảnh hợp lệ hoặc placeholder
│       └── text.js                # normalizeText() – bỏ dấu để tìm kiếm
│
├── user/                          # Trang bán hàng (khách)
│   ├── index.html                 # Tailwind CDN + Axios CDN
│   └── src/
│       ├── style.css
│       ├── main.js                # Entry storefront
│       ├── checkout/
│       │   └── checkout.js        # Modal thanh toán + validate + màn hình xác nhận đơn
│       ├── models/
│       │   └── CartItem.js
│       ├── services/
│       │   ├── productService.js  # GET danh sách
│       │   └── cartStorage.js     # localStorage giỏ hàng
│       ├── store/
│       │   └── cart.js            # Logic giỏ hàng + đồng bộ giá với API
│       └── ui/
│           ├── layout.js
│           ├── productList.js     # Thẻ sản phẩm, khung xương khi tải, lỗi + "Thử lại", không có kết quả
│           ├── productDetail.js   # Modal chi tiết sản phẩm (thông số, camera)
│           ├── addToCart.js       # Thêm vào giỏ + phản hồi (nút, badge, toast)
│           ├── cartView.js        # Danh sách trong giỏ: +/-, xóa (có "Hoàn tác"), tổng tiền
│           ├── cartDrawer.js      # Ngăn kéo giỏ hàng (mở/đóng, focus, Esc)
│           ├── focusTrap.js       # Giữ focus trong modal/drawer, Esc để đóng
│           ├── icons.js           # Icon SVG dùng chung
│           └── toast.js           # Thông báo ngắn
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
        ├── services/
        │   └── productService.js  # CRUD Axios
        ├── utils/
        │   └── validate.js        # Validation form
        └── ui/
            ├── layout.js
            ├── modalFocus.js      # Giữ focus trong modal (a11y)
            └── adminTable.js      # Bảng + form + search/sort
```


## Phân công công việc

| Người | Folder | Việc chính |
|-------|--------|------------|
| Anh Đạo | `user/` | List, filter type, giỏ hàng, localStorage, thanh toán |
| Thái | `admin/` | CRUD Axios, validation, search, sort + `admin/docs` |

## API

- Base: `https://6afc40c6892984c4494b3637.mockapi.io/api/Product` (khai báo trong [`shared/config/api.js`](shared/config/api.js))
- Schema: xem [`admin/docs/product.schema.md`](admin/docs/product.schema.md)

## Quy ước

- Dữ liệu từ API/localStorage khi chèn vào `innerHTML` **phải** qua `escapeHtml()` (kể cả thuộc tính như `src`, `data-*`), vì MockAPI cho phép bất kỳ ai ghi dữ liệu.
- Hiển thị tiền dùng `formatVnd()` trong `shared/utils/format.js`.
- Định dạng code theo `.editorconfig`: `user/src` thụt lề 4 dấu cách, phần còn lại 2 dấu cách.
- Màu sắc (Tailwind, dùng chung cho trang khách và trang admin), chỉ dùng các nhóm sau:
  - `blue`: màu chính (header, nút chính, liên kết, viền focus).
  - `emerald`: hành động mua và trạng thái thành công (Thanh toán, Đặt hàng, "✓ Đã thêm").
  - `rose`: giá tiền, badge, lỗi, xóa.
  - `slate`: chữ, nền và viền trung tính (không dùng `gray-*`).
- Modal và drawer mới dùng `createFocusTrap()` (`user/src/ui/focusTrap.js`) để có Esc, giữ focus khi Tab và trả focus khi đóng.

## Lưu ý

- Ảnh MockAPI mặc định có thể không phải URL hợp lệ → UI dùng ảnh placeholder khi cần.
- Form admin yêu cầu `img` là URL `http`/`https` hợp lệ và giá là số nguyên từ 1.000 ₫ đến 500.000.000 ₫.
- **Trang admin không có đăng nhập.** Ai biết đường dẫn `admin/` (hoặc gọi thẳng MockAPI) đều có thể thêm/sửa/xóa sản phẩm. Chấp nhận được cho dự án học tập dùng MockAPI; nếu triển khai thật cần backend riêng có xác thực.
- Tailwind Play CDN được cố định phiên bản `3.4.17` (CDN này không hỗ trợ CORS nên không dùng được `integrity`). Axios cố định `1.22.0` kèm `integrity` (SRI) — khi nâng phiên bản cần cập nhật lại mã `integrity`. Play CDN chỉ phù hợp cho demo/học tập, không dùng cho production.
