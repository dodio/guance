# 观数 · Sight Data

Next.js 16 service，用于 AI 协作交易流程中的数据展示与审阅。

## Stack

- Next.js 16 (App Router + Route Handlers)
- TypeORM + SQLite (better-sqlite3)
- TailwindCSS（[docs/tesla-design.md](../docs/tesla-design.md) 规范）

## Quick Start

```bash
cp .env.example .env.local
npm install
# 首次或 schema 变更：删除旧库文件后重建（例如 rm ./data/app.db）
npm run db:migrate
npm run dev
```

配置报告目录：设置环境变量 `REPORTS_DIRECTORY`（绝对路径），或将文件放入默认目录 `./data/reports`（相对 service 工作目录）。数据库中的 `filepath` 为该目录下的相对路径。

## 生产 / 本机 PM2 部署

1. 复制并填写环境变量：`cp .env.example .env.local`（**勿**保留 `APP_ACCESS_TOKEN` 的占位符 `replace-with-strong-token`）。
2. 一键部署（会执行 `check:env` → `npm install` → `build` → `db:migrate` → PM2）：

```bash
npm run deploy:local   # 等价于 sh scripts/local_deploy.sh
```

或分步：

```bash
npm run check:env   # 仅校验 .env.local
npm install && npm run build && npm run db:migrate
npm run pm2:start   # 需已安装 pm2：npm i -g pm2
```

PM2 配置见 [`ecosystem.config.cjs`](ecosystem.config.cjs)（进程名 `sight-trade-service`，从 `.env.local` 注入变量；**端口固定为 5000**）。

## Access

- API requests must send `Authorization: Bearer <APP_ACCESS_TOKEN>`.
- Web routes require either:
  - `?access_token=<APP_ACCESS_TOKEN>` on first visit, then cookie auth
  - existing valid auth cookie
- Browser-side `/api/*` fetch can also pass via same-origin auth cookie when Bearer header is absent.
- Missing/invalid token returns `404` by design.

## UI Routes

- `/overview` 总览
- `/reports` 报告索引（阅读 / 主题下拉 / 标签下拉筛选）
- `/reports/view?path=` 报告目录阅览（左侧树 + 右侧预览；`path` 为相对 `REPORTS_DIRECTORY` 的路径）
- `/reports/:id/view` 兼容跳转至 `/reports/view?path=`（按库内 `filepath`）
- `/task-journal` 事项列表（创建事项 + 状态筛选）
- `/task-journal/:id` 事项详情（状态流转 + 添加记录 + 时间线）
- `/proposals` 提案审批

## Task Journal API

- `GET /api/task-journals?status=...&page=1&pageSize=20`
- `POST /api/task-journals`
  - Body:
    - `title`: string
    - `briefMd`: string
    - `scope`: string（可选，默认 `task-journal`）
    - `tags`: string[]（可选）
    - `createdBy`: string | null（可选）
    - `status`: `OPEN | IN_PROGRESS | BLOCKED | DONE | ARCHIVED`（可选，默认 `OPEN`）
    - `startedAt`: ISO datetime（可选）
- `GET /api/task-journals/:id`
- `PATCH /api/task-journals/:id`
  - 可更新：`title | briefMd | scope | tags | status`
- `GET /api/task-journals/:id/entries?page=1&pageSize=100`
- `POST /api/task-journals/:id/entries`
  - Body:
    - `entryType`: `MEMO | LOG | DECISION | ACTION`
    - `sourceType`: `AI | HUMAN | SYSTEM`
    - `message`: string
    - `payload`: object（可选）
    - `eventTime`: ISO datetime（可选）

## Docs

- `docs/openapi-draft.yaml`
- `docs/field-dictionary.md`
- `docs/integration-checklist.md`
