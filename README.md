# Be_PaaS Frontend

Giao diện web cho hệ thống Be_PaaS, hỗ trợ quản lý tài khoản, dự án, biến môi trường, lịch sử triển khai và thông báo. Frontend được xây dựng bằng React và giao tiếp với Be_PaaS Backend qua REST API và Server-Sent Events.

> Đây là repository frontend. Backend, Docker daemon, Nginx và Cloudflare Tunnel không được cấu hình trong repository này.

## Công nghệ

- React 19
- TypeScript
- Vite 8
- React Router DOM 7
- Tailwind CSS 4
- Axios
- Recharts
- React Hot Toast
- React Icons
- SweetAlert2

## Tính năng

- Đăng nhập và bảo vệ route theo trạng thái đăng nhập.
- Quản lý danh sách dự án và tạo dự án mới.
- Xem chi tiết dự án và cấu hình biến môi trường.
- Theo dõi thông tin triển khai, lịch sử và log real-time.
- Xem và quản lý thông báo.
- Quản lý hồ sơ và liên kết GitHub.
- Quản trị người dùng, dự án và nhật ký hoạt động.
- Cấu hình cài đặt cấp hệ thống dành cho quản trị viên.

## Cấu trúc thư mục

```text
public/
  favicon.svg
  icons.svg

src/
  components/
    layout/             # Layout, protected route và public route
    shared/             # Thành phần dùng chung
    ui/                 # Thành phần giao diện cơ bản
  features/
    auth/               # Đăng nhập
    developer/          # Dashboard, dự án và biến môi trường
    profile/            # Hồ sơ và GitHub callback
    notification/       # Danh sách thông báo
    admin/              # Quản trị người dùng, dự án và audit log
    SystemAdmin/        # Cấu hình hệ thống
  lib/
    axios.ts            # Axios instance và interceptor
  routes/
    AppRoutes.tsx       # Khai báo routing
  App.tsx
  main.tsx
  index.css
```

## Yêu cầu

- Node.js phiên bản tương thích Vite 8
- npm
- Be_PaaS Backend đang chạy
- Backend hỗ trợ CORS và cookie từ origin của frontend
- Các địa chỉ domain được cấu hình trên Nginx/Cloudflare Tunnel nếu triển khai public

## Cấu hình backend

Trong `src/lib/axios.ts`, địa chỉ backend hiện được cấu hình mặc định:

```typescript
baseURL: 'http://localhost:8080'
```

Trường hợp backend chạy bằng domain, tunnel hoặc reverse proxy, thay giá trị trên bằng URL backend phù hợp.

```typescript
baseURL: 'https://api.example.com'
```

Frontend gửi cookie cùng request thông qua `withCredentials: true`. Backend phải cấu hình CORS, cookie và origin phù hợp; đồng thời frontend và backend cần sử dụng scheme/domain hợp lệ khi chạy qua HTTPS.

## Cài đặt và chạy local

Clone repository:

```bash
git clone https://github.com/DPSgion/Fe_PaaS.git
cd Fe_PaaS
```

Cài dependencies:

```bash
npm install
```

Chạy development server:

```bash
npm run dev
```

Vite mặc định chạy tại:

```text
http://localhost:5173
```

Khởi động Be_PaaS Backend tại `http://localhost:8080` trước khi dùng các chức năng cần API.

## Kiểm tra và build

Lint source:

```bash
npm run lint
```

Build production:

```bash
npm run build
```

Chạy bản build tạm thời:

```bash
npm run preview
```

Hiện repository chưa có script test tự động.

## Route chính

| Route | Chức năng |
|---|---|
| `/login` | Đăng nhập |
| `/` và `/my-projects` | Danh sách dự án |
| `/projects/new` | Tạo dự án |
| `/project/:projectId/env/:envId` | Chi tiết môi trường dự án |
| `/notifications` | Danh sách thông báo |
| `/profile` | Hồ sơ người dùng |
| `/github/callback` | Callback đăng nhập GitHub |
| `/admin/users-management` | Quản lý người dùng |
| `/admin/all-projects` | Quản lý dự án |
| `/admin/audit-logs` | Nhật ký hoạt động |
| `/admin/projects/:projectId` | Chi tiết dự án dành cho quản trị |
| `/admin/settings` | Cài đặt hệ thống |

## Luồng ứng dụng

`main.tsx` render ứng dụng vào phần tử `root`. `App.tsx` khởi chạy router và hệ thống thông báo toast.

`AppRoutes.tsx` phân biệt route public, route yêu cầu đăng nhập và route nằm trong layout chính. Các yêu cầu dữ liệu được thực hiện thông qua Axios instance trong `src/lib/axios.ts`, với timeout 10 giây, gửi cookie và tự chuyển về `/login` khi nhận lỗi `401 Unauthorized` ngoài yêu cầu đăng nhập.

## Triển khai

Build ứng dụng:

```bash
npm run build
```

Nội dung production nằm trong thư mục `dist`. Thư mục này có thể được phục vụ bởi Nginx hoặc reverse proxy.

Khi deploy, cấu hình:

- `dist` làm thư mục static.
- BrowserRouter phải có fallback về `index.html` cho các route React.
- Origin frontend và backend được phép trong CORS/cookie policy.
- Địa chỉ backend trong Axios trỏ đến domain API thực tế.
- Cloudflare Tunnel và DNS được cấu hình ở hạ tầng ngoài repository nếu cần public dịch vụ.
