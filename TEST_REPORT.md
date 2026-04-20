# Test Report — PocketBase BaaS MVP Demo

- Branch: `claude/test-demo-branch-aE9Mc`
- Commit: `f605256` (feat: add PocketBase self-hosted BaaS MVP demo)
- Test date: 2026-04-20
- Result: **PASS — recommended to merge**

## 1. Overview

Self-hosted BaaS demo built on PocketBase v0.25.9. Delivers register / login, per-user Notes CRUD, realtime sync, and an admin UI. Stack: single-container Go binary + SQLite, vanilla HTML/JS frontend served from `pb_public`.

## 2. Static Review

| Area | File | Result |
| --- | --- | --- |
| Compose topology | `docker-compose.yml` | Single service `pocketbase`, port `${PB_PORT:-8090}:8090`, named volume `pb_data`, RO binds for migrations/hooks/frontend |
| Image build | `backend/Dockerfile` | `alpine:3.19`, pins `PB_VERSION=0.25.9`, downloads binary, ENTRYPOINT binds 0.0.0.0 |
| Schema migration | `backend/pb_migrations/1_create_notes.js` | Creates `notes` with `title` (required, max 200), `content` (text), `user` (relation → users, cascade delete). All four access rules bind to `@request.auth.id` |
| Frontend entry | `frontend/index.html` | 繁中 UI, loads Pico CSS v2 + PocketBase SDK v0.25.2 via CDN |
| Auth module | `frontend/js/auth.js` | Uses `pb.collection('users').authWithPassword()`; auto-login after register |
| Notes module | `frontend/js/notes.js` | CRUD + realtime `subscribe('*')`; `escapeHtml()` used on all user-controlled fields |
| App bootstrap | `frontend/js/app.js` | Routes login/notes sections via `pb.authStore.isValid` |
| Non-Docker path | `scripts/download-pb.sh` | OS/arch detection for linux/darwin × amd64/arm64 |
| Secrets | `.env.example`, source tree | No hardcoded secrets; only `PB_PORT` templated |

SDK version (0.25.2) vs server version (0.25.9) are compatible within the 0.25.x line.

## 3. Runtime Verification

Docker daemon was unavailable in the test environment, so the binary was run directly via `scripts/download-pb.sh` with a symlink `backend/pb_public -> frontend/` (mirrors the compose RO bind `./frontend:/app/pb_public:ro`). All other runtime paths (migrations, SQLite, API router) are identical to the Docker build.

Startup log:
```
Server started at http://0.0.0.0:8090
├─ REST API:  http://0.0.0.0:8090/api/
└─ Dashboard: http://0.0.0.0:8090/_/
```

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | `GET /api/health` | PASS | `{"message":"API is healthy.","code":200,"data":{}}` |
| 2 | `GET /_/` (admin UI) | PASS | `HTTP/1.1 200 OK`, CSP header present |
| 3 | `GET /` (frontend) | PASS | `HTTP/1.1 200 OK`, 3581 bytes, contains `<title>BaaS Notes - PocketBase Demo</title>` |
| 4 | Static asset `GET /js/app.js` | PASS | `200 OK`, 5004 B |
| 5 | Static asset `GET /js/auth.js` | PASS | `200 OK`, 676 B |
| 6 | Static asset `GET /js/notes.js` | PASS | `200 OK`, 2089 B |
| 7 | Static asset `GET /css/style.css` | PASS | `200 OK`, 1283 B |
| 8 | Migration applied (SQLite files + `notes` collection) | PASS | `pb_data/data.db` created, records endpoint returns `{"items":[],"page":1,...}` |
| 9 | Register user A | PASS | `201 + {id: uvpdgphu9j163xm}` |
| 10 | Login user A | PASS | JWT returned (224 chars) |
| 11 | Create note as A | PASS | `{id: b873yurc4418op1, title: hello, user: uvpdgphu9j163xm}` |
| 12 | List notes as A | PASS | 1 item returned (`title=hello`) |
| 13 | Update note as A | PASS | `title` updated to `hello-updated` |
| 14 | List notes unauthenticated | PASS | `{"items":[],"totalItems":0}` (listRule masks records) |
| 15 | Register user B + login | PASS | Separate token returned |
| 16 | List notes as B | PASS | `{"items":[],"totalItems":0}` — cross-user isolation enforced |
| 17 | DELETE A's note as B | PASS (rule enforced) | `HTTP 404 — The requested resource wasn't found.` |
| 18 | DELETE own note as A | PASS | `HTTP 204` |

Access rules from migration line 6-10 behave exactly as expected:

```js
listRule:   "@request.auth.id != \"\" && user = @request.auth.id"
viewRule:   "@request.auth.id != \"\" && user = @request.auth.id"
createRule: "@request.auth.id != \"\""
updateRule: "@request.auth.id != \"\" && user = @request.auth.id"
deleteRule: "@request.auth.id != \"\" && user = @request.auth.id"
```

## 4. Issues Found (non-blocker)

All are follow-up items, none prevent merging.

### Ops / deployment
- `backend/pb_hooks/` shipped empty aside from `.gitkeep`; README could clarify this is intentional.
- First-run admin setup relies on a one-time token printed to stdout. Not called out in `README.md`.
- `pb_data` volume persists between compose restarts; if schema drifts, re-run of migrations may be skipped silently — document a reset path.

### Code quality
- `notes.js` uses inline `onclick="editNote('${note.id}')"` handlers instead of event delegation. Works, but harder to CSP-harden later.
- Error feedback uses `alert()` — acceptable for an MVP; UI would benefit from inline messages.
- No unit / integration / e2e tests. Consider a minimal Playwright smoke that mirrors the checklist in §3.

### Frontend dependencies
- Pico CSS and the PocketBase SDK are pulled from CDN without SRI hashes. Offline usage is unsupported and an integrity regression is undetectable.

### Documentation
- `README.md` doesn't mention `scripts/download-pb.sh` as the non-Docker quick-start; worth a line.
- No troubleshooting section (port-in-use, failed admin bootstrap, dropping `pb_data`).

### Security (none serious)
- `escapeHtml()` is correctly applied to all user-controlled strings rendered in `notes.js`.
- No hardcoded secrets anywhere in the repo.
- `.env.example` only exposes `PB_PORT`.

## 5. Conclusion

**Go — demo behaves as specified.** All register / login / CRUD / isolation checks pass against the actual PocketBase runtime, and the migration is correctly applied on a fresh data directory. Open items are quality-of-life follow-ups rather than defects, and are safe to address after merging the demo into `main`.
