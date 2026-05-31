#!/usr/bin/env bash
# 本地开发一键初始化：SQLite 数据库 + 种子数据
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> GEO Nexus 本地环境初始化 (SQLite)"

if [ ! -f .env.local ]; then
  echo "==> 创建 .env.local ..."
  cp .env.local.example .env.local
  SECRET=$(openssl rand -base64 32)
  if [[ "$(uname)" == "Darwin" ]]; then
    sed -i '' "s/replace-with-openssl-rand-base64-32/${SECRET}/g" .env.local
  else
    sed -i "s/replace-with-openssl-rand-base64-32/${SECRET}/g" .env.local
  fi
  echo "    已生成 AUTH_SECRET / NEXTAUTH_SECRET"
else
  echo "==> 检测到已有 .env.local，跳过创建"
  if grep -q 'DATABASE_URL="file:./prisma/dev.db"' .env.local 2>/dev/null; then
    if [[ "$(uname)" == "Darwin" ]]; then
      sed -i '' 's|DATABASE_URL="file:./prisma/dev.db"|DATABASE_URL="file:./dev.db"|g' .env.local
    else
      sed -i 's|DATABASE_URL="file:./prisma/dev.db"|DATABASE_URL="file:./dev.db"|g' .env.local
    fi
    echo "    已修正 DATABASE_URL 为 file:./dev.db"
  fi
  if ! grep -q '^DATABASE_URL=' .env.local; then
    echo 'DATABASE_URL="file:./dev.db"' >> .env.local
    echo "    已追加 DATABASE_URL (SQLite)"
  fi
  if ! grep -q '^AUTH_SECRET=' .env.local; then
    SECRET=$(openssl rand -base64 32)
    echo "AUTH_SECRET=\"${SECRET}\"" >> .env.local
    echo "NEXTAUTH_SECRET=\"${SECRET}\"" >> .env.local
    echo "    已追加 AUTH_SECRET"
  fi
  if ! grep -q '^NEXTAUTH_URL=' .env.local; then
    echo 'NEXTAUTH_URL="http://localhost:3000"' >> .env.local
  fi
fi

echo "==> 安装依赖 ..."
npm install

echo "==> 生成 Prisma Client (SQLite) ..."
npm run db:local:generate

echo "==> 同步数据库结构 ..."
npm run db:local:push

echo "==> 写入演示种子数据 ..."
npm run db:local:seed

echo ""
echo "✅ 本地环境就绪！"
echo ""
echo "  启动开发服务器:  npm run dev"
echo "  或一键准备+启动:  npm run dev:local"
echo ""
echo "  演示账号: admin@geonexus.local / GeoNexus#2026!"
echo "  数据库文件: prisma/dev.db"
echo "  管理界面:   npm run db:local:studio"
echo ""
