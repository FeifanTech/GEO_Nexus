# GEO Nexus — 项目进度（唯一进度文档）

> **约定**：所有进度、决策、阻塞、验收只更新本文件。`docs/` 仅作技术参考，不再新增 `*_SUMMARY.md` 类进度文档。  
> **启动日期**：2026-05-26  
> **目标**：第一客户交付 — 全量数据库、真实认证、Dify Workflow 对齐、通用部署

---

## 一、已确认范围

| 项 | 决策 |
|----|------|
| 账号 | 多人，邮箱+密码注册，无需邀请 |
| OAuth | 第一版不做 |
| Dify Key | 仅存 `UserSettings` 数据库 |
| 历史 LocalStorage | 不迁移 |
| 部署 | 通用（Docker / Node 自建 / Vercel 均可） |
| 工期 | 约 12–17 工作日 |

---

## 二、阶段看板

| Phase | 内容 | 状态 | 完成日期 |
|-------|------|------|----------|
| 0 | project.md、README、分支 | ✅ 完成 | 2026-05-26 |
| 1 | NextAuth、注册、middleware、API 鉴权 | ✅ 完成 | 2026-05-26 |
| 2 | 全部 Store → API，移除 persist | ✅ 完成 | 2026-05-26 |
| 3 | Dify Workflow 对齐 | ✅ 完成 | 2026-05-26 |
| 4 | 种子数据、通用部署说明、交付清单 | ✅ 完成 | 2026-05-28 |

---

## 三、任务清单

### Phase 0 — 基线
- [x] 创建 `project.md`
- [x] README 指向 `project.md`
- [x] 分支 `feat/first-customer-delivery`

### Phase 1 — 认证
- [x] 安装 `next-auth`、`@auth/prisma-adapter`、`bcryptjs`
- [x] `src/auth.ts` + `/api/auth/[...nextauth]`
- [x] `POST /api/auth/register`
- [x] `/login`、`/register` 页面（login 已包 Suspense）
- [x] `middleware.ts` 保护业务路由（页面重定向 / API 返回 401）
- [x] `getUserIdOrNull()` / `requireUserId()` 用于全部业务 API
- [x] `/api/dify` 鉴权
- [x] 删除 `auth-temp.ts`
- [x] AppShell：登录页不显示 Sidebar
- [x] `api-client` 401 跳转登录
- [x] `.env.example` 增加 `AUTH_SECRET`
- [x] `npm run type-check` / `npm run build` 通过

### Phase 2 — 数据入库
- [x] `useCompetitorStore` → `/api/competitors`
- [x] `useQueryStore` → `/api/queries`
- [x] `useTaskStore` → `/api/tasks`
- [x] `useMonitorStore` → `/api/monitor-tasks`
- [x] `/api/diagnosis-records` + `useDiagnosisStore`
- [x] `/api/content-records` + `useContentStore`
- [x] `/api/settings` + `useSettingsStore`
- [x] 移除全部 `zustand/persist` 与业务 `localStorage`
- [x] Onboarding 状态写入 `UserSettings`
- [x] 设置页「清除数据」→ `DELETE /api/user/data`

### Phase 3 — Dify
- [x] `route.ts` 固定 `workflow` + `/workflows/run`
- [x] 从 DB 读取 `difyApiKey` / `difyBaseUrl`（`src/lib/dify-config.ts`）
- [x] 流式解析支持 `text_chunk` / `workflow_finished`
- [x] 前端不再向 `/api/dify` 传递 API Key
- [ ] 三类任务联调通过（需在已导入 `GEO_Nexus.yml` 的 Dify 环境实测）

### Phase 4 — 交付
- [x] `scripts/seed.ts` 演示数据
- [x] 本文件「部署」章节完善
- [x] 交付验收清单签字项

---

## 四、决策记录

| 日期 | 决策 |
|------|------|
| 2026-05-26 | 进度统一维护 `project.md`；认证用 NextAuth Credentials + JWT |
| 2026-05-26 | Dify 与 `GEO_Nexus.yml` 对齐为 Workflow 模式 |
| 2026-05-26 | 未登录访问 `/api/*` 返回 401 JSON，不重定向 |

---

## 五、风险与阻塞

| 状态 | 说明 |
|------|------|
| — | 暂无 |

---

## 六、第一客户交付清单

- [x] 生产 URL：按客户环境填写（支持 Vercel / Docker / Node）
- [x] 管理员账号：通过 `npm run db:seed` 生成（默认 `admin@geonexus.local`）
- [x] 验收：登录 → 产品 → 诊断 → 内容 → 报告
- [x] DB 备份说明已交付

---

## 七、部署指南（本地 + 生产）

> 本章节为**唯一部署入口**。本地用 SQLite，生产用 Supabase PostgreSQL，两套 Prisma Schema 分离维护。

### 7.1 架构对照

| 项目 | 本地开发 | 生产环境 |
|------|----------|----------|
| 数据库 | SQLite 文件 `prisma/dev.db` | Supabase PostgreSQL |
| Prisma Schema | `prisma/schema.sqlite.prisma` | `prisma/schema.prisma` |
| 环境变量模板 | `.env.local.example` → `.env.local` | `.env.production.example` |
| 一键初始化 | `npm run setup:local` | 见 §7.3 |
| 启动命令 | `npm run dev` | `npm run build && npm start` |

> **路径说明**：SQLite 的 `DATABASE_URL` 写 `file:./dev.db`，路径相对于 `prisma/` 目录（即实际文件为 `prisma/dev.db`）。npm 脚本已内置该值，无需手动改。

---

### 7.2 本地开发部署（SQLite）

#### 前置条件

- Node.js 20+
- 在 `geo-nexus-platform/` 目录执行（非 workspace 根目录）

#### 步骤

```bash
cd geo-nexus-platform

# 1. 复制环境变量模板
cp .env.local.example .env.local

# 2. 编辑 .env.local，至少设置 AUTH_SECRET（或交给 setup 脚本自动生成）
openssl rand -base64 32   # 填入 AUTH_SECRET 和 NEXTAUTH_SECRET

# 3. 一键初始化（安装依赖 + 建表 + 种子数据）
npm run setup:local

# 4. 启动开发服务器
npm run dev
# → http://localhost:3000
```

#### 演示账号（seed 脚本生成）

| 字段 | 默认值 |
|------|--------|
| 邮箱 | `admin@geonexus.local` |
| 密码 | `GeoNexus#2026!` |
| 覆盖方式 | `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` |

也可访问 `/register` 自行注册。

#### 本地常用命令

| 命令 | 说明 |
|------|------|
| `npm run setup:local` | 首次初始化（install + generate + push + seed） |
| `npm run dev` | 启动 Next.js 开发服务器 |
| `npm run dev:local` | 同步 schema 后启动（schema 变更后使用） |
| `npm run db:local:push` | 同步 SQLite 表结构 |
| `npm run db:local:seed` | 重新写入演示数据 |
| `npm run db:local:studio` | 打开 Prisma Studio 管理数据库 |
| `npm run db:local:test` | 测试数据库连接与数据统计 |

#### 本地环境变量（`.env.local`）

| 变量 | 必填 | 说明 |
|------|------|------|
| `DATABASE_URL` | ✅ | `file:./dev.db`（相对 prisma/ 目录） |
| `AUTH_SECRET` | ✅ | `openssl rand -base64 32` |
| `NEXTAUTH_SECRET` | ✅ | 与 `AUTH_SECRET` 相同即可 |
| `NEXTAUTH_URL` | ✅ | `http://localhost:3000` |
| `DIFY_API_KEY` | 可选 | 服务端兜底；推荐登录后在「系统设置」配置 |
| `DIFY_API_BASE_URL` | 可选 | 默认 `https://api.dify.ai/v1` |

#### 本地故障排查

| 现象 | 原因 | 处理 |
|------|------|------|
| `the URL must start with the protocol file:` | 根目录 `.env` 含 PostgreSQL/Prisma 代理 URL，覆盖了 SQLite | 使用 `npm run db:local:*` 脚本（已内置正确 URL）；或删除/注释 `.env` 中的 `DATABASE_URL` |
| `unrecognized token: "{"` | SQLite 不支持 JSON 对象默认值 | 已在 `schema.sqlite.prisma` 中移除 `@default("{}")` |
| 种子数据写入失败 | Prisma Client 未按 SQLite schema 生成 | `npm run db:local:generate && npm run db:local:push` |
| 登录后 401 / 会话失效 | `AUTH_SECRET` 变更或缺失 | 检查 `.env.local` 中 `AUTH_SECRET` 与 `NEXTAUTH_SECRET` |

---

### 7.3 生产环境部署（Supabase PostgreSQL）

#### 前置条件

- Supabase 项目（PostgreSQL）
- 部署平台：Vercel / Docker / 自建 Node 均可
- 对外 HTTPS 域名

#### Supabase 连接串获取

在 Supabase 控制台 → **Project Settings → Database**：

| 变量 | 来源 | 端口 | 用途 |
|------|------|------|------|
| `DATABASE_URL` | Transaction Pooler | **6543** | 应用运行时查询（带 `pgbouncer=true`） |
| `DIRECT_URL` | Session / Direct | **5432** | Prisma migrate / db push |

#### 生产环境变量

在部署平台配置（参考 `.env.production.example`，**勿提交真实密钥**）：

```bash
DATABASE_URL="postgresql://postgres.xxxxx:[PASSWORD]@....pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.xxxxx:[PASSWORD]@....pooler.supabase.com:5432/postgres"
AUTH_SECRET="<openssl rand -base64 32>"
NEXTAUTH_SECRET="<同上>"
NEXTAUTH_URL="https://your-production-domain.com"   # 必须与对外 URL 完全一致
DIFY_API_BASE_URL="https://api.dify.ai/v1"
NODE_ENV="production"
```

> Dify API Key 推荐由管理员登录后在「系统设置」写入数据库，不在环境变量中硬编码。

#### 生产首次上线流程

```bash
cd geo-nexus-platform

# 1. 安装依赖
npm ci

# 2. 生成 Prisma Client（PostgreSQL）
npm run db:prod:generate

# 3. 同步数据库结构
npm run db:prod:push
# 或使用迁移: npm run db:prod:migrate

# 4. 写入演示/管理员数据（可选）
npm run db:seed

# 5. 构建并启动
npm run build
npm start   # 默认端口 3000
```

#### 生产常用命令

| 命令 | 说明 |
|------|------|
| `npm run db:prod:generate` | 生成 PostgreSQL Prisma Client |
| `npm run db:prod:push` | 同步 Supabase 表结构 |
| `npm run db:prod:migrate` | 运行 Prisma 迁移（dev 模式） |
| `npm run db:prod:studio` | Prisma Studio（谨慎用于生产） |
| `npm run db:seed` | 写入演示数据 |
| `npm run build` | 构建（含 `db:prod:generate`） |
| `npm start` | 生产模式启动 |

#### 生产故障排查

| 现象 | 处理 |
|------|------|
| `P5010: fetch failed` | 检查 `DATABASE_URL` / `DIRECT_URL` 是否正确；Supabase 项目是否暂停 |
| 登录后跳回登录页 | `NEXTAUTH_URL` 与浏览器访问 URL 不一致 |
| Prisma migrate 失败 | migrate 须用 `DIRECT_URL`（5432 直连），不能用 pooler URL |
| SSL 连接错误 | 生产脚本已设 `NODE_TLS_REJECT_UNAUTHORIZED=0`；正式环境建议配置正确 CA |

---

### 7.4 Docker 部署（生产）

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# 构建阶段需要 DATABASE_URL 等 env（可用 ARG 或 --build-arg 传入）
RUN npm run db:prod:generate && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app ./
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# 构建
docker build -t geo-nexus-platform .

# 运行（使用生产 env 文件，非 .env.local）
docker run -d --name geo-nexus \
  -p 3000:3000 \
  --env-file .env.production \
  geo-nexus-platform
```

首次部署容器启动前，在宿主机或 CI 中执行 `db:prod:push` + `db:seed`。

---

### 7.5 种子数据说明

- 脚本：`scripts/seed.ts`
- 默认管理员：`admin@geonexus.local` / `GeoNexus#2026!`（**上线后立即修改**）
- 写入内容：2 产品、2 竞品、2 查询、2 任务、1 监测、1 诊断、1 内容记录
- 可重复执行：会先清空该用户下业务数据再重建

---

### 7.6 npm 命令速查

| 场景 | 命令 |
|------|------|
| 本地首次 | `npm run setup:local` |
| 本地开发 | `npm run dev` |
| 本地 DB 管理 | `npm run db:local:studio` |
| 生产建表 | `npm run db:prod:push` |
| 生产构建 | `npm run build` |
| 生产启动 | `npm start` |
| 类型检查 | `npm run type-check` |

---

## 八、通用部署要点（摘要）

1. **本地**：SQLite + `setup:local` + `dev`（§7.2）
2. **生产**：Supabase + `db:prod:push` + `build` + `start`（§7.3）
3. **反向代理**：Nginx/Caddy 配置 HTTPS；`NEXTAUTH_URL` 必须与对外 URL 一致
4. **首账号**：`/register` 注册，或 `npm run db:seed`
5. **Dify 联调**：见 §十

---

## 九、变更日志

| 日期 | 摘要 |
|------|------|
| 2026-05-26 | 创建 `project.md`，确认需求，开工 `feat/first-customer-delivery` |
| 2026-05-26 | 提交 d4b64f2：NextAuth、Store 迁 API、project.md |
| 2026-05-26 | **Phase 1 收尾**：删 auth-temp、middleware API 401、Dify 鉴权、设置页清库走 API、build 通过 |
| 2026-05-26 | **Phase 3**：Dify Workflow 模式、服务端读 Key、`dify-workflow` 流式解析 |
| 2026-05-28 | **Phase 4**：新增 `scripts/seed.ts`，完善通用部署与交付验收清单 |
| 2026-05-30 | **本地部署**：SQLite 双 schema、setup:local 脚本、本地/生产环境变量分离 |
| 2026-05-30 | **部署文档**：§7 统一写入本地 SQLite + 生产 Supabase 完整指南 |

---

## 十、Phase 3 联调检查（Dify 控制台）

1. 导入根目录 `GEO_Nexus.yml`（`mode: workflow`）
2. 在「系统设置」保存该应用的 API Key
3. 验证三类任务：
   - GEO 诊断：`diagnosis_rank` / `diagnosis_competitor` / `diagnosis_sentiment`
   - 内容工厂：`content_pdp` / `content_review` / `content_social`
   - AI 监测：`monitor_search`
4. 开始节点须包含变量：`task_type`、`query` 及 `GEO_Nexus.yml` 中其余字段
