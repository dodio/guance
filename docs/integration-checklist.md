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

## Account adapters
- Create one QMT account and verify:
  - `/api/accounts/:id/context`
  - `/api/accounts/:id/positions`
  - `/api/market/quotes`
- Create one FUTU account and verify same read endpoints through bridge.

## Strategy constraints
- Create strategy A bound to account X.
- Try creating strategy B bound to same account X while A is not archived and expect conflict (`409`).
- Update `/api/strategies/:id/remind` and verify generated strategy log.

## Reports and risk logs
- Report list defaults to metadata only.
- `includeContent=true` returns full body.
- Risk logs query supports `accountId`, `strategyId`, `riskLevel`.

## Kline interval
- Query `/api/market/kline?interval=<value>` for multiple intervals.
- Verify response includes `requested_interval`, `resolved_interval`, `supported_intervals`.
- Verify UI interval switch and fallback hint behavior.
