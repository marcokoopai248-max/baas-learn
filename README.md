# BaaS Notes - 自架 BaaS MVP Demo

使用 [PocketBase](https://pocketbase.io) 建立的自架 Backend as a Service 筆記應用，展示 BaaS 核心功能。

## 功能特色

- **使用者認證** — 註冊、登入、登出
- **CRUD 操作** — 新增、讀取、編輯、刪除筆記
- **即時更新** — WebSocket 即時同步（多分頁可即時看到變化）
- **API 權限控制** — 使用者只能存取自己的筆記
- **Admin UI** — PocketBase 內建管理介面

## 技術架構

| 層級 | 技術 |
|------|------|
| Backend | PocketBase (Go, SQLite) |
| Frontend | HTML + CSS + JavaScript |
| CSS | Pico CSS (classless) |
| SDK | PocketBase JS SDK |
| 部署 | Docker Compose |

## 快速開始

### 前置需求

- [Docker](https://docs.docker.com/get-docker/) + Docker Compose

### 啟動步驟

```bash
# 1. Clone 專案
git clone <repo-url>
cd baas-learn

# 2. 複製環境變數設定（可選）
cp .env.example .env

# 3. 一鍵啟動
docker compose up --build
```

### 開始使用

1. 開啟 **Admin UI**: [http://localhost:8090/_/](http://localhost:8090/_/)
   - 首次使用需建立管理員帳號
   - 確認 `notes` collection 已自動建立（透過 migration）
   - 若 migration 未自動執行，請在 Admin UI 手動建立 `notes` collection（欄位：`title` text、`content` text、`user` relation → users）

2. 開啟**應用程式**: [http://localhost:8090/](http://localhost:8090/)
   - 註冊新帳號 → 登入 → 開始新增筆記

3. 測試**即時更新**：開兩個瀏覽器分頁，在同一帳號下操作，觀察即時同步效果

## 替代方案：不使用 Docker

```bash
# 下載 PocketBase binary
bash scripts/download-pb.sh

# 啟動
cd backend
./pocketbase serve
```

> 注意：使用此方式時，前端檔案需手動複製到 `backend/pb_public/` 目錄，或另外用 HTTP server 提供服務。

## 專案結構

```
baas-learn/
├── docker-compose.yml         # Docker Compose 編排
├── .env.example               # 環境變數模板
│
├── backend/
│   ├── Dockerfile             # PocketBase 容器定義
│   ├── pb_migrations/         # 資料庫 schema migration
│   │   └── 1_create_notes.js  # 建立 notes collection
│   └── pb_hooks/              # 自定義 server-side hooks
│
├── frontend/
│   ├── index.html             # SPA 主頁面
│   ├── css/style.css          # 樣式
│   └── js/
│       ├── app.js             # 應用主邏輯
│       ├── auth.js            # 認證功能
│       └── notes.js           # 筆記 CRUD + 即時更新
│
└── scripts/
    └── download-pb.sh         # PocketBase binary 下載腳本
```

## API 範例

PocketBase 自動產生 REST API，以下為常用操作：

```bash
# 註冊使用者
curl -X POST http://localhost:8090/api/collections/users/records \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"12345678","passwordConfirm":"12345678"}'

# 登入取得 Token
curl -X POST http://localhost:8090/api/collections/users/auth-with-password \
  -H "Content-Type: application/json" \
  -d '{"identity":"user@example.com","password":"12345678"}'

# 建立筆記（需帶 Token）
curl -X POST http://localhost:8090/api/collections/notes/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"我的第一則筆記","content":"Hello BaaS!","user":"<USER_ID>"}'

# 列出筆記
curl http://localhost:8090/api/collections/notes/records \
  -H "Authorization: Bearer <TOKEN>"
```

## 學習資源

- [PocketBase 官方文件](https://pocketbase.io/docs/)
- [PocketBase JS SDK](https://github.com/pocketbase/js-sdk)
- [PocketBase GitHub](https://github.com/pocketbase/pocketbase)

## License

Apache License 2.0
