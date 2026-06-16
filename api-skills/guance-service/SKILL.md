---
name: guance-service
description: 调用观策（Guance）项目内 Next.js Service 的 HTTP API。Use when: 需要写入/查询报告（磁盘 filepath）、事项档案（Task Journal）与记录流、提案审批；或需说明 Base URL、鉴权、`REPORTS_DIRECTORY`、请求体与错误格式。
version: 1.0.0
metadata:
  openclaw:
    category: trading-api
---

# Guance Service API

## 适用场景

- 用户提到「guance service」「/api/reports」「/api/task-journals」「提案审批」等，需要结构化调用本仓库 service 的接口。
- Agent 需要直连 `http(s)://<host>:<port>` 的 Route Handlers。

## 运行前提

- 先在项目根目录的 `.env.local` 中配置运行环境变量（至少 `APP_ACCESS_TOKEN`，建议同时配置 `REPORTS_DIRECTORY`、`DATABASE_URL`、`PORT`）。
- Service 已启动（本地 `npm run dev` 默认 `http://localhost:3000`；PM2 配置可固定为 `5000` 端口）。
- 环境变量中已设置 `APP_ACCESS_TOKEN`。
- 报告正文存放在 `REPORTS_DIRECTORY` 指向目录（绝对路径）；未设置时默认 `{cwd}/data/reports`。数据库 `filepath` 为该目录下相对路径。
- 重大 schema 变更时，可删除 SQLite 文件后执行 `npm run db:migrate`。

## 鉴权

- 所有 `/api/*` 请求必须带 `Authorization: Bearer <APP_ACCESS_TOKEN>`。
- 唯一例外：`GET /api/health`（无需 token）。
- token 缺失或不匹配时按当前安全策略返回 `404`。

## 基础约定

- Base URL：开发通常 `http://localhost:3000`；PM2 生产通常 `http://localhost:5000`。
- 成功响应形如：

```json
{ "ok": true, "data": {} }
```

- 错误响应形如：

```json
{ "ok": false, "error": { "code": "...", "message": "...", "details": null } }
```

## 健康检查

- `GET /api/health`：服务在线探针，无需 token。

---

## 报告 `reports`

### 创建报告

- `POST /api/reports`
- Body 示例：

```json
{
  "title": "标题",
  "filepath": "daily/2026-05-07.md",
  "summary": "可选摘要",
  "tags": ["tag1"],
  "theme": "宏观",
  "hasRead": false
}
```

### 列表与筛选

- `GET /api/reports?keyword=...&theme=...&tag=...&hasRead=true|false&page=1&pageSize=20`
- `theme=__empty__` 表示未分类主题。
- `GET /api/reports?facet=themes`
- `GET /api/reports?facet=tags`

### 单条/已读/删除

- `GET /api/reports/{id}`
- `PATCH /api/reports/{id}`（如 `{ "hasRead": true }`）
- `DELETE /api/reports/{id}`（仅删数据库索引，不删磁盘文件）

### 目录浏览与静态预览

- `GET /api/reports/browse?path=`
- `GET /api/reports/static/<segments...>`（`download=1` 可附件下载）
- `GET /api/reports/{id}/file`（按记录中的 `filepath` 返回文件）

---

## 事项档案 `task-journals`

状态：`OPEN | IN_PROGRESS | BLOCKED | DONE | ARCHIVED`

记录类型：`MEMO | LOG | DECISION | ACTION`

记录来源：`AI | HUMAN | SYSTEM`

### 创建事项

- `POST /api/task-journals`
- Body 示例：

```json
{
  "title": "跟踪某公司财报事件",
  "briefMd": "目标：持续记录观察、决策与动作",
  "scope": "research",
  "tags": ["财报", "跟踪"],
  "createdBy": "agent",
  "status": "OPEN"
}
```

### 列表与详情

- `GET /api/task-journals?status=IN_PROGRESS&page=1&pageSize=20`
- `GET /api/task-journals/{id}`

### 更新事项主档

- `PATCH /api/task-journals/{id}`
- 支持字段：`title`、`briefMd`、`scope`、`tags`、`status`

### 记录流

- `POST /api/task-journals/{id}/entries`
- Body 示例：

```json
{
  "entryType": "DECISION",
  "sourceType": "HUMAN",
  "message": "先等待管理层电话会后再执行",
  "payload": { "reason": "信息尚不完整" }
}
```

- `GET /api/task-journals/{id}/entries?page=1&pageSize=100`

---

## 提案 `proposals`

状态：`PENDING | WITHDRAWN | REJECTED | APPROVED`

- `POST /api/proposals`
- `GET /api/proposals?status=PENDING&page=1&pageSize=50`
- `GET /api/proposals/{id}`
- `PATCH /api/proposals/{id}`（至少包含 `status` 或 `note`）

---

## 页面导航（观策 UI）

- `/overview`
- `/reports`
- `/reports/view?path=相对路径`
- `/reports/{id}/view`
- `/task-journal`
- `/task-journal/{id}`
- `/proposals`
