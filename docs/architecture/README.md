# Sơ đồ cấu trúc: Booking-Travel trên ECS + ALB 443 + Route 53 + CloudFront, đăng nhập JWT

> Giai đoạn 1: đăng nhập bằng **JWT tự làm** (Spring Security, đã có sẵn trong BE). Giai đoạn 2: chuyển sang **Cognito**.
> Region chính: **ap-northeast-1 (Tokyo)**. Dùng tên miền có sẵn trong Route 53, ký hiệu `<tên-miền>`.
> Quy mô thực hành: **1 task cho mỗi service, RDS Single-AZ**, không Multi-AZ, WAF hay ElastiCache.
> Mã nguồn: repo `trungchan/Booking-Travel` — `1. MySQL` (DB), `2. Backend` (Spring Boot 2.7, Java 11), `3. Frontend` (React + Vite + antd).

| Tên miền | Dùng cho | Trỏ tới |
|---|---|---|
| `travel.<tên-miền>` | Người dùng truy cập | CloudFront |
| `alb.travel.<tên-miền>` | CloudFront gọi vào (origin) | ALB |

## 0. Mạng (VPC tự tạo)

Sơ đồ chi tiết (3 trang: Network design · Security design · Service & Resources): [`booking-travel-aws.drawio`](booking-travel-aws.drawio) – mở bằng app.diagrams.net hoặc extension Draw.io của VS Code.

| Thành phần | Giá trị |
|---|---|
| VPC | `booking-vpc` 10.0.0.0/16 (**tự tạo**, không dùng Default VPC), 2 AZ: ap-northeast-1a, 1c |
| Public subnet | 10.0.1.0/24 (1a) · 10.0.2.0/24 (1c) – ALB, NAT Gateway, Bastion |
| Private subnet – App | 10.0.11.0/24 (1a) · 10.0.12.0/24 (1c) – ECS Fargate (FE, BE) |
| Private subnet – Data | 10.0.21.0/24 (1a) · 10.0.22.0/24 (1c) – RDS (DB subnet group cần 2 AZ) |
| public-rtb | 10.0.0.0/16 → local · 0.0.0.0/0 → Internet Gateway |
| private-rtb | 10.0.0.0/16 → local · 0.0.0.0/0 → NAT Gateway · S3 prefix list → Gateway Endpoint |

> Chi phí: NAT Gateway ở Tokyo khoảng $0.062/giờ (+ phí dữ liệu), ~$4.5 cho 3 ngày.

---

## 1. Kiến trúc tổng thể (giai đoạn 1: JWT)

```mermaid
flowchart TB
    U(["👤 Người dùng<br/>travel.tên-miền"])
    R53["Route 53<br/>hosted zone có sẵn"]

    subgraph GLOBAL["Dịch vụ toàn cầu"]
        ACM1["ACM · us-east-1<br/>chứng chỉ cho CloudFront"]
        CF["CloudFront<br/>HTTPS · thêm header bí mật<br/>X-Origin-Verify"]
    end

    subgraph TOKYO["AWS · Tokyo · VPC booking-vpc (tự tạo)"]
        ACM2["ACM · Tokyo<br/>chứng chỉ cho ALB"]
        ALB["ALB<br/>:80 → chuyển sang :443<br/>:443 kiểm tra header bí mật"]
        subgraph ECS["ECS Fargate cluster"]
            FE["Service FE · 1 task<br/>nginx + Vite build (dist/) · :80"]
            BE["Service BE · 1 task<br/>Spring Boot 2.7 + JWT · :8080"]
        end
        RDS[("RDS MySQL 8 · Single-AZ<br/>BookingTravels<br/>User.password = BCrypt")]
        SM[("Secrets Manager<br/>DB password · JWT secret")]
        ECR[("ECR<br/>booking-fe · booking-be")]
        CW["CloudWatch Logs"]
    end

    U -->|"① hỏi DNS"| R53
    R53 -.->|"A Alias"| CF
    U -->|"② HTTPS"| CF
    ACM1 -.-> CF
    CF -->|"③ HTTPS tới alb.travel.tên-miền"| ALB
    ACM2 -.-> ALB
    ALB -->|"mặc định"| FE
    ALB -->|"/api/*"| BE
    BE -->|"JDBC :3306"| RDS
    SM -.->|"task def: secrets"| BE
    ECR -.->|"kéo image"| ECS
    FE -.-> CW
    BE -.-> CW

    classDef g fill:#ede9fe,stroke:#7c3aed,color:#000
    classDef run fill:#dcfce7,stroke:#15803d,color:#000
    classDef data fill:#fef3c7,stroke:#b45309,color:#000
    classDef dns fill:#dbeafe,stroke:#1d4ed8,color:#000
    class CF,ACM1 g
    class ALB,FE,BE run
    class RDS,SM,ECR data
    class R53,ACM2,CW dns
```

> FE và BE dùng **chung một tên miền** `travel.<tên-miền>` (FE ở `/`, BE ở `/api/*`). FE build với `VITE_API_URL=/api/v1/` (đường dẫn tương đối, đã đặt sẵn trong `.env.production`).
> ⚠️ **Vẫn phải cấu hình CORS ở BE**: `APP_CORS_ALLOWED_ORIGINS=https://travel.<tên-miền>`. Lý do: trình duyệt gửi header `Origin` khi POST, còn CloudFront (origin request policy `AllViewerExceptHostHeader`) đổi `Host` thành `alb.travel...`; Spring thấy `Origin` ≠ `Host` nên coi là gọi chéo domain và trả **403 "Invalid CORS request"** (đăng nhập, đặt tour đều hỏng). Đã tái hiện và kiểm chứng cách sửa bằng mô hình nginx-giả-ALB.

---

## 2. Tên miền, chứng chỉ và các chặng HTTPS

```mermaid
flowchart LR
    B(["Trình duyệt"]) -->|"HTTPS<br/>travel.tên-miền"| CF["CloudFront"]
    CF -->|"HTTPS<br/>alb.travel.tên-miền"| ALB["ALB :443"]
    ALB -->|"HTTP trong VPC<br/>:80 / :8080"| T["ECS task"]

    C1["Chứng chỉ 1<br/>ACM <b>us-east-1</b><br/>travel.tên-miền"] -.->|"gắn vào"| CF
    C2["Chứng chỉ 2<br/>ACM <b>Tokyo</b><br/>alb.travel.tên-miền"] -.->|"gắn vào listener 443"| ALB

    D1["Route 53<br/>travel → A Alias CloudFront"] -.-> CF
    D2["Route 53<br/>alb.travel → A Alias ALB"] -.-> ALB

    classDef cert fill:#fef3c7,stroke:#b45309,color:#000
    classDef dns fill:#dbeafe,stroke:#1d4ed8,color:#000
    class C1,C2 cert
    class D1,D2 dns
```

| Điểm cần nhớ | Lý do |
|---|---|
| Cần **2 chứng chỉ ở 2 region** | CloudFront chỉ dùng chứng chỉ ở **us-east-1**; ALB dùng chứng chỉ **cùng region** với nó (Tokyo) |
| Có thể xin 1 chứng chỉ gồm `travel.<tên-miền>` và `*.travel.<tên-miền>` ở cả 2 region | Bản ghi xác thực DNS giống nhau, bấm "Create records in Route 53" một lần là cả hai được duyệt |
| Origin của CloudFront là `alb.travel.<tên-miền>`, không phải DNS mặc định của ALB | Chứng chỉ của ALB phải khớp tên origin, nếu không CloudFront báo lỗi 502 |
| Từ ALB vào task chỉ là HTTP | Nằm trong VPC, đủ cho thực hành |

---

## 3. CloudFront và ALB chia đường

```mermaid
flowchart TB
    R(["Request tới CloudFront"]) --> P{"Đường dẫn?"}
    P -->|"/api/*"| B1["Behavior /api/*<br/>không cache<br/><b>chuyển tiếp header Authorization</b><br/>+ mọi query string"]
    P -->|"còn lại: /, /search, /booking/5, /assets/..."| B2["Behavior mặc định<br/>cache file tĩnh"]
    B1 --> O["Origin: alb.travel.tên-miền<br/>+ header X-Origin-Verify"]
    B2 --> O
    O --> L{"ALB :443<br/>header X-Origin-Verify đúng?"}
    L -->|"sai / không có"| X["403<br/>(người gọi thẳng vào ALB)"]
    L -->|"đúng, /api/*"| TB["backend-tg → Spring Boot :8080"]
    L -->|"đúng, còn lại"| TF["frontend-tg → nginx :80<br/>không có file thì trả index.html"]

    classDef cf fill:#ede9fe,stroke:#7c3aed,color:#000
    classDef alb fill:#dcfce7,stroke:#15803d,color:#000
    classDef bad fill:#fee2e2,stroke:#b91c1c,color:#000
    class R,P,B1,B2,O cf
    class L,TB,TF alb
    class X bad
```

| Thiết lập | Giá trị | Lý do |
|---|---|---|
| Behavior `/api/*`: cache policy | Tự tạo: TTL 0 / 0 / 1, cache key gồm header **Authorization** và **mọi query string** | Với request GET, CloudFront **bỏ header Authorization** nếu không đưa vào cache policy → GET `/api/v1/Bookings` sẽ luôn 401. Query string cần cho phân trang và bộ lọc (`page, size, sort, search, findTour, minPrice…`) |
| Behavior `/api/*`: allowed methods | **GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE** | BE có `POST/PUT/DELETE /Tours`, `/Bookings`. Mặc định CloudFront chỉ cho GET/HEAD |
| Behavior `/api/*`: origin request policy | **AllViewerExceptHostHeader** | Gửi header `Host: travel...` sang ALB sẽ không khớp chứng chỉ `alb.travel...`. Hệ quả: BE phải khai báo `APP_CORS_ALLOWED_ORIGINS` (xem mục 1) |
| Behavior mặc định | CachingOptimized | File tĩnh của Vite (`/assets/*.js`, ảnh) có hash trong tên nên cache lâu được |
| Custom header của origin | `X-Origin-Verify: <chuỗi ngẫu nhiên>` | ALB chỉ nhận request có header này, chặn người gọi thẳng vào ALB |
| ALB listener :80 | Redirect sang HTTPS :443 | |
| ALB listener :443 | Rule 1: header đúng + `/api/*` → `backend-tg`. Rule 2: header đúng → `frontend-tg`. Mặc định: trả **403** | |
| Health check `frontend-tg` | `GET /` → 200 | nginx |
| Health check `backend-tg` | `GET /actuator/health` → 200 `{"status":"UP"}` | Đã có (`spring-boot-starter-actuator`). Đường dẫn không nằm trong `/api/*` nên CloudFront/ALB rule không chuyển từ ngoài vào; target group gọi thẳng cổng 8080 của task |

> FE dùng React Router (`/search`, `/booking/:id`, `/admin/...`). Khi F5 ở các trang này, nginx phải trả `index.html` (`try_files $uri /index.html;`), nếu không sẽ 404.

---

## 4. Ai được nói chuyện với ai (Security Group)

```mermaid
flowchart LR
    CF["CloudFront"] -->|":443<br/>prefix list<br/>cloudfront.origin-facing"| ALB["sg-alb"]
    ALB -->|":80 và :8080"| ECS["sg-ecs"]
    ECS -->|":3306"| RDS["sg-rds"]
    BA["sg-bastion<br/>EC2 nạp Bookings Travel.sql"] -->|":3306"| RDS
    I(["Internet khác"]) -. "bị chặn" .-x ALB

    classDef a fill:#dbeafe,stroke:#1d4ed8,color:#000
    classDef b fill:#fef3c7,stroke:#b45309,color:#000
    classDef c fill:#dcfce7,stroke:#15803d,color:#000
    class ALB a
    class ECS b
    class RDS,BA c
```

| Security Group | Inbound |
|---|---|
| `sg-alb` | TCP 443 từ managed prefix list `com.amazonaws.global.cloudfront.origin-facing` (chỉ CloudFront vào được) |
| `sg-ecs` | TCP 80 và TCP 8080, nguồn `sg-alb` |
| `sg-rds` | TCP 3306, nguồn `sg-ecs` và `sg-bastion` |
| `sg-bastion` | Để trống, vào bằng Session Manager hoặc EC2 Instance Connect |

> Prefix list chặn được Internet nói chung, nhưng **CloudFront của người khác** vẫn đi vào được. Header bí mật `X-Origin-Verify` ở mục 3 chặn nốt trường hợp này.
> Task ECS nằm **private subnet, không có Public IP**: ra Internet (kéo image ECR, gửi log CloudWatch, đọc Secrets Manager) qua **NAT Gateway**; dữ liệu S3 (layer image) qua **S3 Gateway Endpoint**. RDS **không** bật public access.
> File `Bookings Travel.sql` có `DROP DATABASE IF EXISTS BookingTravels` → chỉ chạy **một lần** lúc khởi tạo; chạy lại là mất hết dữ liệu.

---

## 5. Luồng đăng nhập và đặt tour bằng JWT (giai đoạn 1)

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant CF as CloudFront
    participant ALB
    participant BE as Spring Boot
    participant DB as RDS MySQL

    U->>CF: POST /api/v1/auth/login<br/>{ userName, password }
    CF->>ALB: + X-Origin-Verify
    ALB->>BE: /api/* → backend-tg
    BE->>DB: findByUserName (bảng User)
    DB-->>BE: User (password BCrypt, role ADMIN/USER)
    BE->>BE: AuthenticationManager so khớp BCrypt,<br/>ký JWT (HS256, secret từ Secrets Manager)
    BE-->>U: 200 { id, userName, role, token }
    Note over U: FE lưu token, role, id vào localStorage
    U->>CF: POST /api/v1/Bookings<br/>Authorization: Bearer token<br/>{ guest, status, bookingDate, userId, toursId }
    CF->>ALB: chuyển tiếp cả Authorization
    ALB->>BE: /api/*
    BE->>BE: JwtRequestFilter kiểm tra chữ ký, hạn dùng, role
    alt hợp lệ, đủ quyền
        BE->>DB: lưu booking (tính total_price)
        BE-->>U: 200 / 201
    else không có token / sai / hết hạn
        BE-->>U: 401 → FE xoá token, chuyển về /login
    else thiếu quyền (USER gọi API admin)
        BE-->>U: 403
    end
```

| API | Ai được gọi (sau khi sửa bảo mật) |
|---|---|
| `POST /api/v1/auth/login`, `POST /api/v1/Registers` | Ai cũng được |
| `GET /api/v1/Tours`, `/Tours/{id}`, `/departures`, `/Destinations` | Ai cũng được (xem tour) |
| `POST /api/v1/Bookings` | Đã đăng nhập (USER, ADMIN) |
| `POST/PUT/DELETE /api/v1/Tours`, `GET/PUT/DELETE /api/v1/Bookings`, `GET /api/v1/user` | Chỉ **ADMIN** |

> ✅ Đã áp dụng phân quyền này trong BE và kiểm thử 51 trường hợp API (401 khi chưa đăng nhập / token sai, 403 khi USER gọi API admin…).

---

## 6. Giai đoạn 2: chuyển sang Cognito

```mermaid
flowchart TB
    U(["👤 Người dùng"])
    COG["Cognito User Pool<br/>group: admin"]
    CF["CloudFront"]
    ALB["ALB :443"]
    FE["ECS: FE<br/>React + aws-amplify"]
    BE["ECS: BE<br/>Spring Boot<br/>oauth2-resource-server"]
    RDS[("RDS MySQL<br/>bảng User: bỏ cột password<br/>thêm cột cognito_sub")]

    U -->|"① đăng nhập / đăng ký"| COG
    COG -->|"② access token"| U
    U -->|"③ Bearer token"| CF --> ALB
    ALB -->|"mặc định"| FE
    ALB -->|"/api/*"| BE
    BE -.->|"④ tải khoá công khai JWKS<br/>(task ra Internet qua NAT Gateway)"| COG
    BE --> RDS

    classDef aws fill:#ffedd5,stroke:#ea580c,color:#000
    classDef run fill:#dcfce7,stroke:#15803d,color:#000
    classDef data fill:#fef3c7,stroke:#b45309,color:#000
    class COG aws
    class CF,ALB,FE,BE run
    class RDS data
```

**Giữ nguyên:** Route 53, ACM, CloudFront, ALB, Security Group, ECS, RDS.

| Thành phần | Giai đoạn 1 (JWT) | Giai đoạn 2 (Cognito) |
|---|---|---|
| Ai kiểm tra mật khẩu | Spring Boot + BCrypt | Cognito |
| Ai phát token | Spring Boot (HS256, secret riêng) | Cognito (RS256) |
| Backend kiểm tra token | `JwtRequestFilter` + `JwtTokenUtils` | Spring Security resource server, đọc JWKS của Cognito |
| Phân quyền | `role` của User (ADMIN/USER) | claim `cognito:groups` (group `admin`) |
| Bảng `User` | có cột `password` | bỏ `password`, thêm `cognito_sub` |
| `authController`, `UserRegisterController` | `POST /auth/login`, `POST /Registers` | bỏ |
| Secrets Manager | DB password + JWT secret | chỉ còn DB password |
| Frontend | `LoginPage` gọi `/api/v1/auth/login`, lưu token ở localStorage | dùng `aws-amplify` (`signIn`, `signUp`, `fetchAuthSession`); `RequireAuth` đọc group `admin` |
| Đăng ký, quên mật khẩu | tự làm (quên mật khẩu chưa có) | có sẵn |

---

## 7. Trạng thái code (nhánh `claude/fe-redesign`)

| # | Phần | Việc | Trạng thái |
|---|---|---|---|
| 1 | BE | Build được trên Linux (UTF-8), Spring Boot 2.7.18 | ✅ |
| 2 | BE | DB / JWT secret / CORS đọc từ biến môi trường | ✅ |
| 3 | BE | Phân quyền theo bảng mục 5, lỗi trả JSON 400/401/403/404/409 | ✅ |
| 4 | BE | `/actuator/health` cho ALB | ✅ |
| 5 | BE | `Dockerfile` (Maven → JRE 11, chạy user thường) | ✅ |
| 6 | FE | `.env.production` = `/api/v1/`, `Dockerfile` nginx + `nginx.conf` (React Router) | ✅ |
| 7 | DB | Script tạo mới + `migration_v2.sql`, sửa dữ liệu mẫu | ✅ |
| 8 | Local | `docker-compose.yml` chạy MySQL + BE + FE | ✅ |

**Đã kiểm thử:** 51 test API trực tiếp vào BE + MySQL 8; 9 luồng giao diện (Playwright) ở 3 chế độ: mock, FE dev → BE, và **mô hình giống AWS** (container FE + container BE + MySQL, nginx đóng vai ALB chia `/api/*`).

### Biến môi trường cho task BE (ECS task definition)

| Tên | Nguồn |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://<rds-endpoint>:3306/BookingTravels?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Ho_Chi_Minh` (environment) |
| `SPRING_DATASOURCE_USERNAME` | environment |
| `SPRING_DATASOURCE_PASSWORD` | **secrets** → Secrets Manager |
| `APP_JWT_SECRET` | **secrets** → Secrets Manager (≥ 32 ký tự) |
| `APP_CORS_ALLOWED_ORIGINS` | environment: `https://travel.<tên-miền>` |
