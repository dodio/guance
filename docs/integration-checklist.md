# Integration Checklist

## Boot
- Copy `.env.example` to `.env.local` and fill `APP_ACCESS_TOKEN`.
- Run `npm install`.
- Run `npm run db:migrate`.
- Run `npm run dev`.

## Access control
- Browser open with `?access_token=...` once, then ensure redirect drops token from URL.
- Call any `/api/*` without bearer token and verify `404`.
- Call `GET /api/health` without token and verify `200` / JSON `ok: true`.

## Reports
- Create report metadata through `POST /api/reports`.
- Verify list filters: `theme`, `tag`, `hasRead`.
- Verify browse and static preview:
  - `GET /api/reports/browse`
  - `GET /api/reports/static/<path>`

## Task journals
- Create journal through `POST /api/task-journals`.
- Verify status updates via `PATCH /api/task-journals/:id`.
- Append entries via `POST /api/task-journals/:id/entries`.
- Verify timeline list via `GET /api/task-journals/:id/entries`.

## Proposals
- Create proposal via `POST /api/proposals`.
- Verify status transitions and note updates via `PATCH /api/proposals/:id`.
