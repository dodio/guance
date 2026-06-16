#!/usr/bin/env node
/**
 * 部署前校验：必须存在 .env.local，且关键变量已配置（非占位符）。
 */
const fs = require("fs");
const path = require("path");
const { parseEnvFile } = require("./parse-env-file.cjs");

const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env.local");

const fail = (msg) => {
  console.error(`[check-env] ${msg}`);
  process.exit(1);
};

if (!fs.existsSync(envPath)) {
  fail(`缺少 ${path.relative(process.cwd(), envPath) || ".env.local"}。请复制 .env.example 为 .env.local 并填写。`);
}

const env = parseEnvFile(envPath);

const PLACEHOLDER_TOKEN = "replace-with-strong-token";

const requireNonPlaceholder = (key, placeholder) => {
  const v = env[key];
  if (v === undefined || String(v).trim() === "") {
    fail(`环境变量 ${key} 未在 .env.local 中设置。`);
  }
  if (String(v).trim() === placeholder) {
    fail(`环境变量 ${key} 仍为占位符，请改为实际值（勿使用 ${placeholder}）。`);
  }
};

requireNonPlaceholder("APP_ACCESS_TOKEN", PLACEHOLDER_TOKEN);

const reportsDir = env.REPORTS_DIRECTORY;
if (reportsDir && String(reportsDir).trim() !== "") {
  const raw = String(reportsDir).trim();
  const abs = path.isAbsolute(raw) ? path.resolve(raw) : path.resolve(root, raw);
  try {
    fs.mkdirSync(abs, { recursive: true });
  } catch (e) {
    fail(`无法创建 REPORTS_DIRECTORY: ${abs} — ${e.message}`);
  }
} else {
  const defaultReports = path.join(root, "data", "reports");
  try {
    fs.mkdirSync(defaultReports, { recursive: true });
  } catch (e) {
    fail(`无法创建默认报告目录: ${defaultReports} — ${e.message}`);
  }
}

const dataDir = path.join(root, "data");
try {
  fs.mkdirSync(dataDir, { recursive: true });
} catch (e) {
  fail(`无法创建 data 目录: ${e.message}`);
}

console.log("[check-env] 必需变量已配置：APP_ACCESS_TOKEN");
if (env.DATABASE_URL) console.log(`[check-env] DATABASE_URL=${env.DATABASE_URL}`);
if (env.REPORTS_DIRECTORY) console.log(`[check-env] REPORTS_DIRECTORY=${path.isAbsolute(env.REPORTS_DIRECTORY) ? path.resolve(env.REPORTS_DIRECTORY) : path.resolve(root, env.REPORTS_DIRECTORY)}`);
console.log("[check-env] OK");
