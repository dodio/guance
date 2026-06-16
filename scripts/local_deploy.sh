#!/bin/sh
# Local deploy: check env, install, build, migrate, PM2 (POSIX sh; use sh or bash to run)
set -eu

cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)

echo "[local_deploy] cwd: $ROOT"

node scripts/check-env.cjs

echo "[local_deploy] npm install"
npm install

echo "[local_deploy] npm run build"
npm run build

echo "[local_deploy] npm run db:migrate"
npm run db:migrate

if ! command -v pm2 >/dev/null 2>&1; then
  echo "[local_deploy] pm2 not found, installing globally..."
  npm install -g pm2
fi

echo "[local_deploy] PM2 start sight-trade-service"
pm2 delete sight-trade-service 2>/dev/null || true
pm2 start ecosystem.config.cjs

echo "[local_deploy] done. Try: pm2 logs sight-trade-service"
