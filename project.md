# GEO Nexus — 项目进度（唯一进度文档）

> **约定**：所有进度、决策、阻塞、验收只更新本文件。`docs/` 仅作技术参考，不再新增 `*_SUMMARY.md` 类进度文档。  
> **启动日期**：2026-05-26  
> **目标**：第一客户交付 — 全量数据库、真实认证、Dify Workflow 对齐、通用部署  
> **Phase 5 目标**：客户试点 — 100 query × 4 平台 × X 渠道，排名提升可量化，负面情感可追踪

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
| 5 | 客户试点：批次监测、看板、排名/情感、渠道内容 | 🔲 规划中 | — |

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

### Phase 5 — 客户试点（一个月）
- [ ] **W1** 需求确认签字（§11.2 待确认项）
- [ ] **W1** 数据模型：`MonitorBatch` / `BatchResult` / `CitationRecord`
- [ ] **W1** 问题库：CSV 导入 + 100 query + 意图标签
- [ ] **W2** 批次执行引擎（100×4，队列/限速/重试）
- [ ] **W2** Dify 结构化输出（提及/排名/引用/情感）
- [ ] **W3** 监测看板 + 平台对比 + 引用来源 + 批次趋势
- [ ] **W3** 排名提升 Δ（基线 vs 当前批次）
- [ ] **W3** 负面情感分析 + 负面 query 清单
- [ ] **W4** 内容投放 × X 渠道批量生成
- [ ] **W4** 定时批次 + 生产 UAT + 操作手册

---

## 四、决策记录

| 日期 | 决策 |
|------|------|
| 2026-05-26 | 进度统一维护 `project.md`；认证用 NextAuth Credentials + JWT |
| 2026-05-26 | Dify 与 `GEO_Nexus.yml` 对齐为 Workflow 模式 |
| 2026-05-26 | 未登录访问 `/api/*` 返回 401 JSON，不重定向 |
| 2026-05-31 | Phase 5 启动：基于客户 Demo 视频与试点目标，制定一个月研发计划（§11） |
| 2026-05-31 | 在 Next.js 平台迭代（不重做 Streamlit）；批次监测 + 看板对齐 Demo UX |

---

## 五、风险与阻塞

| 状态 | 说明 |
|------|------|
| ⚠️ | Phase 5 启动前须完成 §11.2 **待客户确认项**（尤其 4 平台名单、GEO 得分公式、基线定义） |
| ⚠️ | 100×4=400 次/批次 Dify 调用，需评估耗时与限流策略 |
| ⚠️ | v1 平台采集可能为 Dify 工作流模拟，须与客户对齐「真实 API / 自动化脚本」排期 |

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
| 2026-05-31 | **Phase 5**：客户试点一个月研发计划、§11.2 待确认需求分析项 |

---

## 十、Phase 3 联调检查（Dify 控制台）

1. 导入根目录 `GEO_Nexus.yml`（`mode: workflow`）
2. 在「系统设置」保存该应用的 API Key
3. 验证三类任务：
   - GEO 诊断：`diagnosis_rank` / `diagnosis_competitor` / `diagnosis_sentiment`
   - 内容工厂：`content_pdp` / `content_review` / `content_social`
   - AI 监测：`monitor_search`
4. 开始节点须包含变量：`task_type`、`query` 及 `GEO_Nexus.yml` 中其余字段

---

## 十一、Phase 5 — 客户试点（一个月研发计划）

> **依据**：客户 Demo 视频截图（Streamlit 试点看板）+ 口头实施目标  
> **策略**：在现有 **GEO Nexus Platform**（Next.js + Dify + DB）上迭代，Demo 作 UX 参考，**不重做 Streamlit**

### 11.1 客户目标与验收映射

| 目标 | 技术含义 | 建议验收口径（待 §11.2 确认） |
|------|----------|------------------------------|
| **100 query** | 问题库 ≥100 条，单次批次可全选参与监测 | 1 批次覆盖 100 题，明细可查 |
| **4 平台** | 4 个 AI 平台分别采集回答并计分 | 每题 4 份结果入库；分平台看板 |
| **X 渠道** | 内容侧多发布渠道 | 内容工厂支持渠道维度批量生成（头条/小红书/抖音/知乎等） |
| **排名提升** | 相对基线批次的可量化改善 | 提及率或 GEO 得分 Δ = 当前批次 − 基线批次 |
| **情感分析（负面）** | 识别负面表述并汇总 | 负面 query 清单 + 负面率趋势 + 可导出 |

### 11.2 需求分析 — 待客户确认项（重点关注）

> **⚠️ 以下项须在 W1（第 1 周）内与客户书面确认，未确认项不得进入开发默认值。**

#### A. 范围与平台

| # | 待确认问题 | 影响 | 建议默认（仅作讨论起点） |
|---|-----------|------|------------------------|
| A1 | **4 个 AI 平台具体名单**？Demo 出现豆包、DeepSeek、百度、知乎、小红书、抖音等 | 平台 Adapter、看板 Tab、批次结果列 | 豆包、DeepSeek、通义千问、Kimi |
| A2 | **「X 渠道」完整列表**及 v1 必须支持几个？ | 内容工厂渠道枚举、批量 UI | v1 至少 2 个：小红书 + 头条；预留抖音、知乎 |
| A3 | **100 query 来源**：客户提供 Excel / 平台录入 / 混合？是否含意图分类（咨询型/选购型）？ | 导入模板、问题库字段 | CSV 导入 + 意图标签，与客户 Demo 一致 |
| A4 | **试点品牌/产品**：监测目标品牌名、竞品清单是否由客户提供？ | `targetBrand`、竞品分析模块 | 沿用 seed 演示品牌，试点前替换为真实客户数据 |

#### B. 指标与基线（排名提升）

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| B1 | **「排名提升」主指标**选哪一个？提及率 / GEO 综合得分 / SEO 排名 / 多指标并列？ | 看板主 KPI、报告文案 | 主指标：品牌提及率；辅指标：GEO 综合得分 |
| B2 | **GEO 综合得分公式**各维度及权重？Demo 含：提及率、引用率、位置得分、情感得分 | 指标计算服务、不可随意改公式 | 等权 25%×4，试点后可根据客户调整 |
| B3 | **基线批次如何定义**？首次完整跑通 / 指定日期 / 优化前手动标记？ | Δ 计算逻辑 | 用户标记「基线批次」或系统自动取第一次 `completed` 批次 |
| B4 | **「提升多少」是否有目标值**？（如提及率 +10pp、GEO +15 分） | 验收标准、报告高亮 | 试点期优先「流程通 + 指标可信」；业务涨幅不作硬性 KPI |
| B5 | **排名**采用数值名次还是区间（如 Top3 / 未出现）？ | `BatchResult.position` 字段类型 | 名次 nullable + `mentioned` 布尔 |

#### C. 情感分析（负面）

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| C1 | **负面判定标准**：关键词 / LLM 打分 / 二者结合？ | Dify prompt、后处理规则 | LLM 输出 `sentimentScore(0-100)` + `isNegative` |
| C2 | **情感得分刻度**：0–100 还是 0–10？中性分是多少？ | 图表 Y 轴、表格列 | 0–100，50 为中性（与 Demo 部分截图一致） |
| C3 | **交付形态**：仅负面列表 / 含原文片段 / 需分类（质量/价格/服务等）？ | 问答明细 UI、导出字段 | 负面 query 列表 + 片段 + 可选分类 tag |
| C4 | **是否需要与「舆情审计」诊断模块合并**？ | 模块边界 | 监测批次走结构化指标；诊断仍保留长文报告 |

#### D. 采集与自动化

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| D1 | **v1 是否必须真实调用各 AI 平台 API**？还是 Dify 工作流模拟回答即可？ | 工期、合规、Adapter 设计 | v1：Dify 统一工作流 + 平台参数；v2：真实 API/脚本 |
| D2 | 客户 Demo 提到 **「deep sleep 提问脚本」** — 是否需提供/对接？ | 外部脚本集成 | v1 不集成；预留 `PlatformAdapter` 接口 |
| D3 | **批次执行频率**：仅手动 / 每周定时 / 每日？ | `ScheduledTask`、Cron UI | v1 手动 + 可选每周定时 |
| D4 | **单批次 SLA**：400 次调用可接受的最长耗时？ | 并发数、限流 | 建议与客户确认 ≤4 小时 |

#### E. 引用与竞品

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| E1 | **引用来源 TOP N** 域名统计是否必须？N=20？ | `CitationRecord` 聚合 | TOP 20，按平台筛选 |
| E2 | **网页引用率**如何定义？回答内 URL / 客户已发文章被引用？ | 指标口径、后续爬虫需求 | v1：从 AI 回答解析 URL 域名；发文引用追踪放 v2 |
| E3 | **竞品分析**竞品名单固定还是 LLM 自动抽取？ | 竞品模块数据源 | 优先 DB 竞品库 + LLM 补充 |

#### F. 部署与账号

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| F1 | **生产环境**：Supabase + 客户域名？ | `NEXTAUTH_URL`、上线时间 | 按 §7.3 通用部署 |
| F2 | **试点账号数量**与数据隔离要求？ | 多租户策略 | 已有 userId 隔离；每客户独立账号 |
| F3 | **Dify 实例**：客户自有 / 我方托管？API Key 谁维护？ | 设置页、运维 | 客户控制台 Key，存 `UserSettings` |

#### 确认记录（签字栏）

| 确认项 | 客户确认 | 确认日期 | 备注 |
|--------|----------|----------|------|
| A1 四平台名单 | ☐ | | |
| B1–B3 指标与基线 | ☐ | | |
| C1–C3 负面情感口径 | ☐ | | |
| D1 采集方式 v1/v2 | ☐ | | |
| 整体验收标准 | ☐ | | |

---

### 11.3 Demo vs 现状差距

| Demo 模块 | 客户 Demo | 当前 Platform | Phase 5 动作 |
|-----------|-----------|---------------|--------------|
| GEO 监测看板 | ✅ 批次趋势、综合得分 | 🔶 单任务监测，无批次 | 新增 `/geo-dashboard` |
| 平台对比 | ✅ 豆包/DeepSeek 等 | 🔶 多模型但未分平台趋势 | 平台维度聚合 |
| 引用来源 | ✅ TOP 20 域名 | ❌ | `CitationRecord` + 表格 |
| 竞品分析 | ✅ 频次柱状图 | 🔶 竞品库有，无监测聚合 | 从批次结果统计 |
| 问题库 | ✅ 百级 + 分类 | ✅ 问题库已有 | CSV 导入 + 批量选择 |
| 批次明细 | ✅ | ❌ | `MonitorBatch` 模型 |
| 情感分析 | ✅ 0–100 趋势 | 🔶 简单 positive/negative | 结构化负面指标 |
| 内容投放 | ✅ 渠道 × 批量 | 🔶 内容工厂无渠道批次 | 渠道字段 + 批量 UI |
| 自动化 | 🔶 口述后续 | ❌ | `ScheduledTask` 接 monitor |

**可复用（不推倒重来）**：认证、问题库、AI 监测、GEO 诊断、内容工厂、报告、Dify Workflow、`DifyMarkdown` 渲染。

---

### 11.4 技术架构（扩展性）

```
┌─────────────────────────────────────────────────────────┐
│  前端：监测看板 / 平台对比 / 问题库 / 内容投放 / 报告      │
├─────────────────────────────────────────────────────────┤
│  应用层：批次调度 · 指标计算 · 基线对比 · 情感聚合        │
├─────────────────────────────────────────────────────────┤
│  数据层：MonitorBatch · BatchResult · Citation · Channel  │
├─────────────────────────────────────────────────────────┤
│  执行层：Dify Workflow（monitor / sentiment / content）   │
└─────────────────────────────────────────────────────────┘
```

**规模**：100 query × 4 平台 = **400 次/批次** → 须服务端队列（并发 2–3、失败重试、断点续跑）。

**扩展点**：`PlatformAdapter`（v2 真实 API）、`ContentChannel` 配置表、指标权重可配置、批次分片（1000+ query）。

---

### 11.5 四周研发排期

#### 第 1 周：数据基座 + 100 Query + 需求确认

| 任务 | 产出 |
|------|------|
| **§11.2 待确认项与客户对齐** | 签字表归档 |
| Prisma：`MonitorBatch`、`BatchResult`、`CitationRecord` | 双 schema 同步 |
| 问题库 CSV 导入、意图标签、批量选择 100 条 | `/query-library` 增强 |
| API：`POST/GET /api/monitor-batches` | 创建批次、查进度 |
| 平台/渠道配置（设置页或独立配置） | 4 平台 + X 渠道枚举 |

**周验收**：≥100 query 入库；批次可创建；确认项有书面结论。

#### 第 2 周：4 平台批量监测 + 后台执行

| 任务 | 产出 |
|------|------|
| 批次执行引擎（API 触发 + DB 状态机） | 400 次/批可跑完 |
| Dify：`monitor_search` 结构化 JSON 输出 | 提及/排名/引用/情感 |
| `PlatformAdapter` v1（Dify 参数区分平台） | 可替换为真实采集 |
| 引用域名解析入库 | TOP N 聚合基础 |
| AI 监测页：「运行批次」+ 进度 | 替代纯单任务 |

**周验收**：完成 1 次完整 100×4 批次；`BatchResult` 明细可查。

#### 第 3 周：看板 + 排名提升 + 负面情感

| 任务 | 产出 |
|------|------|
| 指标服务：GEO 得分、基线 Δ | 按 §11.2 确认公式实现 |
| 页面：监测看板、平台对比、引用来源 | 对齐 Demo UX |
| 负面情感：得分、标记、query 清单 | 可筛选、可导出 |
| 报告页：基线 vs 当前对比卡片 | 提升幅度可视化 |
| 问答明细：query × 平台全文 | `DifyMarkdown` |

**周验收**：客户可见批次趋势；负面列表可用；Δ 指标可解释。

#### 第 4 周：渠道内容 + 自动化 + UAT

| 任务 | 产出 |
|------|------|
| 内容工厂：选题 × 渠道 × 批量（10/50/100） | 内容投放闭环 |
| `ScheduledTask` 定时监测批次 | 手动 + Cron |
| 生产部署 + 客户种子（100 query 模板） | Supabase 上线 |
| 操作手册 + Phase 5 验收 | 更新本文件 checklist |

**月验收**：

| 项 | 标准 |
|----|------|
| 100×4 | 1 批次跑通，明细完整 |
| 排名提升 | 相对基线有可展示 Δ |
| 负面情感 | Top N 负面 query + 占比 |
| X 渠道 | ≥2 渠道批量生成可演示 |
| 扩展性 | 平台/渠道/权重可配置 |

---

### 11.6 人力与风险

| 角色 | 投入 | 职责 |
|------|------|------|
| 全栈 | 1 人 × 4 周 | 批次引擎、看板、API、DB |
| Dify/AI | ~0.3 人 | Workflow 结构化、情感 prompt |
| 产品/客户 | ~0.2 人 | §11.2 确认、UAT |

| 风险 | 缓解 |
|------|------|
| 待确认项拖延 | W1 前 2 天必须开确认会；未定项用「建议默认」并标注风险 |
| 400 次/批超时 | 队列、限速、夜间跑批 |
| 指标口径变更 | 公式配置化，权重放 `UserSettings` JSON |
| Demo 预期偏差 | 本计划 §11.3 差距表与客户 Demo 逐页过一遍 |

---

### 11.7 里程碑日历（示例）

| 周次 | 里程碑 |
|------|--------|
| W1 | 需求确认 + 100 query + 批次模型 |
| W2 | 首次 100×4 批次跑通 |
| W3 | 看板 / 提升 Δ / 负面情感 |
| W4 | 渠道内容 + 定时批次 + 生产 UAT |
