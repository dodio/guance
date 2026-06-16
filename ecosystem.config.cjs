/**
 * PM2 配置：在 service 目录执行 `pm2 start ecosystem.config.cjs`
 * 环境变量从同目录 .env.local 注入（与 check-env / local_deploy 一致）。
 * 监听端口固定为 5000（覆盖 .env.local 中的 PORT，如需修改请改本文件）。
 */
const path = require("path");
const { parseEnvFile } = require("./scripts/parse-env-file.cjs");

const root = __dirname;
const envLocal = parseEnvFile(path.join(root, ".env.local"));

module.exports = {
  apps: [
    {
      name: "sight-trade-service",
      cwd: root,
      script: "npm",
      args: "run start",
      interpreter: "none",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      exp_backoff_restart_delay: 100,
      env: {
        NODE_ENV: "production",
        ...envLocal
      },
    },
  ],
};
