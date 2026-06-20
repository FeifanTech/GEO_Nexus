# GEO Nexus — 项目进度（唯一进度文档）

> **约定**：所有进度、决策、阻塞、验收只更新本文件。`docs/` 仅作技术参考，不再新增 `*_SUMMARY.md` 类进度文档。  
> **启动日期**：2026-05-26  
>
> **最近评审**：2026-06-20
>
> **产品目标**：建设可持续运行的 GEO 运营平台，使客户能够建立问题库、跨 AI 平台采集回答、计算可解释指标、识别负面信号、生成优化内容，并通过重复监测验证改善效果。
>
> **当前交付目标（Phase 5）**：完成一个可验收的客户试点闭环 — 100 query × 4 平台 × 至少 2 个内容渠道，结果可追溯、指标可复算、失败可恢复、变化可对比。

## 零、成功定义与当前判断

### 0.1 “完整 GEO 平台”的定义

平台只有同时满足以下六项，才可称为完整 GEO 平台；页面存在或流程可演示不等于能力完成。

| 能力 | 完成标准 |
|------|----------|
| 数据采集 | 明确区分真实平台采集、平台官方 API、第三方服务和 LLM 模拟；每条结果记录采集来源、平台、时间、原始回答和执行版本 |
| 指标可信 | 提及、位置、引用、情感和 GEO 得分均有书面定义；同一原始结果可重复计算得到相同指标；禁止随机生成排名或补造数据 |
| 运营闭环 | 问题库 → 批次监测 → 洞察 → 内容优化 → 再次监测 → 基线对比可完整执行 |
| 执行可靠 | 批次在服务端运行，支持限速、重试、超时、幂等、断点续跑和取消；关闭浏览器不影响执行 |
| 生产可用 | 具备认证、用户隔离、密钥保护、日志、告警、备份、恢复、测试和发布回滚能力 |
| 客户可验收 | 结果可查询、筛选、导出和解释；验收数据、操作手册、已知限制及责任边界齐全 |

### 0.2 2026-06-20 评审结论

| 维度 | 当前判断 | 主要缺口 |
|------|----------|----------|
| 基础管理与认证 | 基本完成 | 仍需安全加固、输入校验和生产验证 |
| Dify 集成 | 代码完成，联调未验收 | 三类任务尚未在目标 Dify 环境完成端到端验收 |
| 单任务监测 | 可演示，不可作为可信指标 | 当前存在启发式和随机排名，结果写入存在异步一致性风险 |
| 批次 GEO 运营 | 未开始 | 缺批次模型、后台执行、结构化结果、指标与趋势 |
| 生产工程 | 基础部署说明已具备 | 缺自动化测试、CI、监控告警、限流、密钥加密和恢复演练 |

**总体判断**：当前适合作为功能原型和客户需求确认工具；在 Phase 5 的数据可信性、批次执行和生产门禁完成前，不应对外宣称为“可量化排名提升的完整 GEO 平台”。

---

## 一、已确认范围

| 项 | 决策 |
|----|------|
| 账号 | 多人，邮箱+密码注册，无需邀请 |
| OAuth | 第一版不做 |
| Dify Key | 第一版存 `UserSettings` 数据库；生产前必须加密存储、服务端脱敏返回并支持轮换 |
| 历史 LocalStorage | 不迁移 |
| 部署 | 通用（Docker / Node 自建 / Vercel 均可） |
| Phase 5 工期 | 4 周功能开发 + 2 周联调、稳定性和 UAT；若仅做模拟采集 Demo，可压缩至 4 周 |
| 数据真实性 | 禁止随机或无依据补造排名；模拟采集必须在 UI、报告和导出中明确标识 |
| v1 不包含 | OAuth、团队协作、公开 API 平台、自动内容发布、千级 query、高可用多区域部署 |

---

## 二、阶段看板

| Phase | 内容 | 状态 | 完成日期 |
|-------|------|------|----------|
| 0 | project.md、README、分支 | ✅ 完成 | 2026-05-26 |
| 1 | NextAuth、注册、middleware、API 鉴权 | ✅ 完成 | 2026-05-26 |
| 2 | 全部 Store → API，移除 persist | ✅ 完成 | 2026-05-26 |
| 3 | Dify Workflow 对齐 | ⚠️ 代码完成 / 联调待验收 | — |
| 4 | 种子数据、通用部署说明、交付清单 | ⚠️ 文档完成 / 生产验收待执行 | — |
| 5A | 正确性与工程基线 | 🚧 进行中 | — |
| 5B | 客户试点：批次监测、看板、排名/情感、渠道内容 | 🔲 待开始 | — |
| 5C | 生产联调、稳定性、UAT | 🔲 待开始 | — |
| 6 | 四平台用户端 RPA 扩展与长期运维 | 🔲 待开始 | — |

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

### Phase 5A — 正确性与工程基线（必须先完成）
- [x] 删除随机排名；无法确定位置时保存 `null`
- [ ] Dify Workflow 输出版本化结构化 JSON（平台侧 schema v1 校验与文本降级已完成）
- [x] 修复监测结果异步写入竞态；结果按顺序完成落库后再推进任务
- [x] 执行取消信号真正传递到请求层
- [x] Dify `user` 由服务端会话生成，不接受客户端伪造
- [ ] API 输入校验、统一错误格式、注册与 Dify 调用限流
- [ ] Dify Key 加密存储、脱敏返回、日志禁止输出密钥
- [x] 建立首组自动化测试：文本解析与 schema v1 结构化结果共 7 个测试
- [x] 将 `package-lock.json` 纳入版本控制，恢复 `npm ci` 可重复安装基础
- [ ] 扩展测试与 CI：指标计算、API 鉴权、批次状态机

### Phase 5B — 客户试点功能
- [ ] **Gate 0** 需求确认签字（§11.2 待确认项）
- [ ] **W1** 数据模型：`MonitorBatch` / `BatchResult` / `CitationRecord` / `MetricSnapshot`
- [ ] **W1** 问题库：CSV 导入 + 100 query + 意图标签 + 导入校验报告
- [ ] **W2** 批次执行引擎（100×4，队列/限速/重试/幂等/断点续跑）
- [ ] **W2** 四平台 Adapter 与采集来源标识
- [ ] **W2** Dify 结构化输出（提及/位置/引用/情感/置信度/解析版本）
- [ ] **W3** 完成首个 100×4 批次与数据质量验收
- [ ] **W4** 监测看板 + 平台对比 + 引用来源 + 批次趋势
- [ ] **W4** 排名提升 Δ（基线 vs 当前批次）与指标复算
- [ ] **W4** 负面情感分析 + 负面 query 清单
- [ ] **W5** 内容投放 × 至少 2 个渠道批量生成
- [ ] **W5** 定时批次 + 结果导出

### Phase 5C — 生产联调与验收
- [ ] 三类 Dify 任务在目标环境端到端联调通过
- [ ] 完成至少两次 100×4 全量批次及失败恢复演练
- [ ] 完成性能、成本、安全和数据隔离检查
- [ ] 配置日志、错误监控、任务失败告警和备份
- [ ] 生产部署、客户 UAT、操作手册、已知限制和验收签字

### Phase 6 — 四平台用户端 RPA
- [ ] 完成通义千问、DeepSeek、豆包、Kimi 用户端产品适配器
- [ ] 每个平台支持登录状态检测、验证码人工接管、超时和失败截图
- [ ] 保存回答正文、原生引用、产品 URL、采集时间和页面证据
- [ ] 建立页面选择器版本、每日冒烟测试和改版告警
- [ ] 完成 API vs RPA 并列看板，不混合统计来源
- [ ] 四平台分别完成 20 query 稳定性测试和客户验收

---

## 四、决策记录

| 日期 | 决策 |
|------|------|
| 2026-05-26 | 进度统一维护 `project.md`；认证用 NextAuth Credentials + JWT |
| 2026-05-26 | Dify 与 `GEO_Nexus.yml` 对齐为 Workflow 模式 |
| 2026-05-26 | 未登录访问 `/api/*` 返回 401 JSON，不重定向 |
| 2026-05-31 | Phase 5 启动：基于客户 Demo 视频与试点目标，制定一个月研发计划（§11） |
| 2026-05-31 | 在 Next.js 平台迭代（不重做 Streamlit）；批次监测 + 看板对齐 Demo UX |
| 2026-06-20 | Phase 5 调整为 5A 正确性基线、5B 试点功能、5C 生产验收；完整交付周期调整为 4+2 周 |
| 2026-06-20 | 指标可信性设为硬门禁：禁止随机排名，所有指标必须可追溯、可复算 |
| 2026-06-20 | AI 架构确认：所有大模型能力由 Dify Workflow 执行；四平台采用真实调用；GEO Nexus Worker 拆分并调度 100×4 个执行单元 |
| 2026-06-20 | `GEO_Nexus.yml` 由本项目维护；允许调整 Dify 输入输出协议，监测结果统一为版本化结构化 JSON |
| 2026-06-20 | 首期四平台确认为通义千问、DeepSeek、豆包、Kimi；同时支持官方模型 API 与用户端 AI 产品 RPA 两种真实采集轨道 |
| 2026-06-20 | 双轨实现顺序：先完成 API 批次监测，再接入 RPA；两者共用 Dify 标准化与统一指标协议，但报告必须分来源展示 |
| 2026-06-20 | Phase 5 验收范围为 API 四平台 + 至少 1 个 RPA 平台生产验证；Phase 6 再完成四平台 RPA，避免页面自动化风险阻塞核心试点 |
| 2026-06-20 | Phase 5A 首批完成：移除随机/演示指标、服务端生成 Dify user、请求可取消、监测结果顺序落库、四平台范围收敛 |
| 2026-06-20 | 平台已支持 Dify `raw_answer + result_json` schema v1；工作流未升级时降级为文本解析并标记 `partial`，不补造指标 |

---

## 五、风险与阻塞

| 等级 | 风险 | 触发条件 | 缓解与负责人 |
|------|------|----------|--------------|
| P0 | 指标不可信 | 排名由启发式或随机值产生；结构化输出校验失败 | Phase 5A 先删除随机值；AI/全栈共同定义 schema 和黄金样本 |
| P0 | 采集口径混淆 | API 模型回答与用户端产品回答混合统计 | 每条结果保存 `sourceType`、`collectionMode` 和产品入口；看板默认分来源展示 |
| P0 | 批次无法可靠完成 | 400 次调用由浏览器执行、页面关闭或部署超时 | 选择持久化队列/Worker；支持幂等、重试和断点续跑 |
| P0 | 需求未冻结 | 四平台、指标公式、基线定义未确认 | Gate 0 未通过不得进入指标和看板开发 |
| P1 | 成本或耗时失控 | API 或 RPA 单批成本、耗时超过客户预算/SLA | Gate 0 分别完成 API 与 RPA 技术探针，记录 P50/P95、成功率和单批成本预测 |
| P1 | RPA 稳定性不足 | 登录失效、验证码、页面改版、反自动化或结果加载超时 | 独立 RPA Worker、平台级适配器、截图留证、人工接管和降级为 API |
| P1 | 密钥泄露 | Dify Key 明文存储或完整返回浏览器 | 加密、脱敏、轮换；生产日志审查 |
| P1 | 部署平台不适配 | Vercel 请求时限无法承载长批次 | Web 与 Worker 分离；Vercel 只触发任务，不承载长执行 |
| P1 | 双 Prisma Schema 漂移 | SQLite 与 PostgreSQL 模型不一致 | CI 同时校验两个 schema；每次模型变更必须双写并生成差异检查 |
| P2 | UAT 时间被功能开发挤占 | 前五周未持续回归，问题集中到 W6 | 每周保留验收样本；独立安排 2 周稳定期 |

---

## 六、第一客户交付清单

- [x] 部署方式和环境变量说明已准备（支持 Vercel / Docker / Node）
- [x] 演示管理员种子脚本已准备（默认账号仅用于本地/试点）
- [x] 基础验收路径已定义：登录 → 产品 → 诊断 → 内容 → 报告
- [x] DB 备份说明已准备
- [ ] 填写并验证实际生产 URL
- [ ] 移除或修改默认管理员密码
- [ ] 在目标 Dify 环境完成三类任务联调
- [ ] 执行生产冒烟测试和跨用户数据隔离测试
- [ ] 完成一次真实备份与恢复演练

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

# 3A. 试点环境可直接同步数据库结构
npm run db:prod:push

# 3B. 正式生产环境必须使用已审查的迁移
npx prisma migrate deploy --schema=prisma/schema.prisma

# 4. 写入演示/管理员数据（仅试点环境可选）
npm run db:seed

# 5. 构建并启动
npm run build
npm start   # 默认端口 3000
```

#### 生产常用命令

| 命令 | 说明 |
|------|------|
| `npm run db:prod:generate` | 生成 PostgreSQL Prisma Client |
| `npm run db:prod:push` | 同步 Supabase 表结构，仅建议试点/非关键环境使用 |
| `npm run db:prod:migrate` | 当前为 `migrate dev`，仅用于开发迁移生成，不得在正式生产运行 |
| `npx prisma migrate deploy --schema=prisma/schema.prisma` | 正式生产应用已提交迁移 |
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
| SSL 连接错误 | `NODE_TLS_REJECT_UNAUTHORIZED=0` 只能作为临时排障；正式生产必须配置正确 CA 并移除此设置 |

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
2. **生产**：Supabase + `prisma migrate deploy` + `build` + `start`（§7.3）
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

### 10.1 联调通过标准

每类任务至少准备 3 个固定输入样本，以下条件全部满足才可勾选 Phase 3 完成：

| 检查项 | 通过标准 |
|--------|----------|
| HTTP 与流式协议 | 成功请求返回 200；SSE 可完整结束；无空响应和重复拼接 |
| 输出结构 | 结构化任务通过 JSON schema 校验；长文本任务能稳定提取最终文本 |
| 数据落库 | 原始输出、结构化输出、workflow run id、执行时间和错误信息可追溯 |
| 错误处理 | 无效 Key、未发布工作流、限流、超时和网络失败均显示可操作错误 |
| 权限 | 未登录不可调用；Dify `user` 使用服务端用户标识 |
| 回归 | 诊断、内容、监测三类任务各 3 个样本连续运行 3 次无阻塞性错误 |

---

## 十一、Phase 5 — 客户试点（六周交付计划）

> **依据**：客户 Demo 视频截图（Streamlit 试点看板）+ 口头实施目标  
> **策略**：在现有 **GEO Nexus Platform**（Next.js + Dify + DB）上迭代，Demo 作 UX 参考，**不重做 Streamlit**

### 11.1 客户目标与验收映射

| 目标 | 技术含义 | 建议验收口径（待 §11.2 确认） |
|------|----------|------------------------------|
| **100 query** | 问题库 ≥100 条，单次批次可全选参与监测 | 1 批次覆盖 100 题；导入错误可定位；每题执行状态和明细可查 |
| **4 平台** | 4 个 AI 平台分别采集回答并计分 | 每题 4 份结果入库；分平台看板；每条结果标明真实/模拟采集来源 |
| **X 渠道** | 内容侧多发布渠道 | 内容工厂支持渠道维度批量生成（头条/小红书/抖音/知乎等） |
| **排名提升** | 相对基线批次的可量化改善 | 提及率或 GEO 得分 Δ = 当前批次 − 基线批次；原始结果可复算 |
| **情感分析（负面）** | 识别负面表述并汇总 | 负面 query 清单 + 原文证据 + 负面率趋势 + 可导出 |
| **可靠性** | 400 个执行单元可恢复运行 | 完成率 ≥98%；失败项可重试；重复触发不产生重复结果 |
| **可解释性** | 客户能理解指标来源 | 报告展示公式版本、样本量、采集时间、来源类型和已知限制 |

### 11.2 需求分析 — 待客户确认项（重点关注）

> **⚠️ 以下项须在 Gate 0（正式开发前）与客户书面确认，未确认项不得进入开发默认值。**

#### A. 范围与平台

| # | 待确认问题 | 影响 | 建议默认（仅作讨论起点） |
|---|-----------|------|------------------------|
| A1 | **4 个 AI 平台具体名单** | 平台 Adapter、看板 Tab、批次结果列 | **已确认：通义千问、DeepSeek、豆包、Kimi** |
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
| D1 | **真实调用方式** | Adapter、认证方式、引用可信度、合规和指标解释 | **已确认：官方模型 API + 用户端 AI 产品 RPA 均支持；先 API、后 RPA** |
| D2 | RPA 使用的具体产品入口、账号来源、登录方式和验证码处理？ | RPA 适配器、账号安全、人工接管 | Gate 0 为四个平台逐项登记 URL、账号责任方和登录约束 |
| D3 | **批次执行频率**：仅手动 / 每周定时 / 每日？ | `ScheduledTask`、Cron UI | v1 手动 + 可选每周定时 |
| D4 | **单批次 SLA**：API 与 RPA 分别可接受的最长耗时？ | 并发数、限流、RPA 资源数 | API 建议 ≤1 小时；RPA 建议 ≤4 小时，Gate 0 实测后确认 |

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

#### G. 成本、合规与数据保留

| # | 待确认问题 | 影响 | 建议默认 |
|---|-----------|------|----------|
| G1 | 单批次和月度调用预算上限？ | 队列并发、重试次数、执行频率 | Gate 0 用 20×4 样本测算，超预算时暂停自动批次 |
| G2 | AI 回答和客户 query 是否包含敏感信息？ | 日志脱敏、Dify 数据出境、数据保留 | v1 禁止录入个人敏感信息；客户确认 Dify 数据处理条款 |
| G3 | 原始回答、指标和日志保留多久？ | 存储成本、清理任务、报告追溯 | 原始回答 180 天，执行日志 90 天，可配置 |
| G4 | 是否允许将模拟采集用于正式 KPI？ | 报告声明、业务责任 | 默认仅用于流程验证，不作为真实平台排名承诺 |

#### 确认记录（签字栏）

| 确认项 | 客户确认 | 确认日期 | 备注 |
|--------|----------|----------|------|
| A1 四平台名单 | ☑ 已确认 | 2026-06-20 | 通义千问、DeepSeek、豆包、Kimi |
| B1–B3 指标与基线 | ☐ | | |
| C1–C3 负面情感口径 | ☐ | | |
| D1 真实调用 | ☑ 已确认 | 2026-06-20 | 官方模型 API + 用户端产品 RPA；先 API、后 RPA |
| G1–G4 成本与合规 | ☐ | | |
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
┌────────────────────────────────────────────────────────────┐
│ 前端：看板 / 问题库 / 批次明细 / 内容投放 / 报告           │
├────────────────────────────────────────────────────────────┤
│ Web API：鉴权 · 参数校验 · 创建批次 · 查询状态 · 导出      │
├────────────────────────────────────────────────────────────┤
│ 持久化队列 + Worker：限速 · 重试 · 幂等 · 断点续跑 · 取消  │
├────────────────────────────────────────────────────────────┤
│ 采集层：Dify API 轨道 / RPA 用户端产品轨道                  │
├────────────────────────────────────────────────────────────┤
│ Dify Workflow：任务路由 · 模型调用 · 语义分析 · 结构化输出  │
├────────────────────────────────────────────────────────────┤
│ 指标服务：结构化校验 · 指标计算 · 基线对比 · 情感聚合      │
├────────────────────────────────────────────────────────────┤
│ 数据层：Batch · Result · Citation · MetricSnapshot · Audit  │
└────────────────────────────────────────────────────────────┘
```

**规模**：100 query × 4 平台 = **400 次/批次**。Web 请求只负责创建任务和查询状态，长任务必须由独立 Worker 执行。具体队列实现须在 Gate 0 选型并记录 ADR；Vercel Serverless 请求不得直接承担完整批次。

**职责边界**：

- GEO Nexus：用户与权限、问题库、批次拆分、队列与 Worker、限速重试、结果落库、指标复算、看板、报告和审计。
- API 轨道：GEO Nexus Worker 调用 Dify；Dify 根据 `platform` 路由到通义千问、DeepSeek、豆包或 Kimi 的真实模型 API，并输出统一结果。
- RPA 轨道：独立 RPA Worker 操作四个平台的用户端产品，采集原始回答、引用、截图和产品元数据，再调用 Dify 的标准化任务完成语义分析。
- Dify Workflow：`task_type` 路由、API 平台路由、Prompt 编排、监测结果语义抽取和统一结构化输出。
- 单个监测执行单元只处理一个 `query × platform`；一次 Dify 调用不承载整个 100×4 批次。
- GEO Nexus 保存 Dify 原始输出和标准化结果；业务指标不能只存在于 Dify 会话中。
- API 与 RPA 是两组独立批次或独立结果维度，默认不直接合并计算；只有在报告明确标注口径时才允许聚合。

**扩展点**：Dify 平台分支、`ContentChannel` 配置表、指标权重与公式版本化、批次分片（1000+ query）、组织级数据隔离。

### 11.4.1 最小状态机

| 实体 | 状态 |
|------|------|
| Batch | `draft → queued → running → completed / partial / failed / cancelled` |
| Result | `pending → running → succeeded / failed / skipped` |

状态迁移必须由服务端执行并记录时间、尝试次数、错误码和执行版本。批次完成状态由结果聚合计算，不能由前端直接写入。

### 11.4.2 Dify Workflow 设计

根目录 `GEO_Nexus.yml` 是可导入 Dify 的唯一主工作流配置。当前文件仍是“单 OpenAI 节点 + 通用 Prompt”的原型，必须重构为以下逻辑：

```
Start
  └─ task_type 路由
      ├─ diagnosis_* → 诊断 Prompt / 模型 → Markdown 输出
      ├─ content_*   → 内容 Prompt / 模型 → Markdown 输出
      └─ monitor_search
          └─ collection_mode 路由
              ├─ api
              │   └─ platform 路由
              │       ├─ qwen     → 通义千问真实 API
              │       ├─ deepseek → DeepSeek 真实 API
              │       ├─ doubao   → 豆包真实 API
              │       └─ kimi     → Kimi 真实 API
              └─ rpa_normalize
                  └─ 接收 RPA 原始回答、引用和元数据
                    ↓
              标准化 / JSON 校验
                    ↓
              Workflow End
```

设计约束：

- 保留单一 Dify 应用入口，通过 `task_type` 路由不同 AI 任务。
- `monitor_search` 每次只接收一个 `platform` 和一个 `collection_mode`，禁止使用逗号分隔的 `models` 在一次请求中模拟多个平台。
- API 轨道必须使用四个平台各自的真实 Provider 或 HTTP API。
- RPA 轨道不在 Dify 内运行浏览器；RPA Worker 负责采集，Dify 负责对采集结果进行统一语义分析。
- Prompt 不得要求模型“自然提及目标品牌”；监测必须保持中立，否则会污染提及率。
- Dify 负责语义抽取，但 GEO Nexus 仍需对 JSON schema、枚举和数值范围做二次校验。
- 工作流版本、Prompt 版本、模型名称和 Provider 必须随结果返回并落库。

### 11.4.3 Dify 统一输入协议

所有请求使用同一个 Workflow API。公共输入如下：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `schema_version` | string | 是 | 输入协议版本，初始为 `1.0` |
| `task_type` | string | 是 | `diagnosis_*`、`content_*`、`monitor_search` |
| `request_id` | string | 是 | GEO Nexus 生成的幂等和追踪 ID |
| `query` | string | 按任务 | 用户原始问题；监测任务必填 |
| `product_json` | JSON string | 按任务 | 产品、品牌和卖点快照 |
| `target_brand` | string | 监测必填 | 目标品牌标准名称 |
| `brand_aliases_json` | JSON string | 否 | 品牌别名数组，用于提及识别 |
| `competitors_json` | JSON string | 否 | 竞品标准名称与别名 |
| `platform` | string | 监测必填 | 本次真实调用的平台 ID |
| `collection_mode` | string | 监测必填 | `api` 或 `rpa_normalize` |
| `raw_answer` | string | RPA 必填 | RPA 从用户端产品采集的原始回答 |
| `citations_json` | JSON string | RPA 可选 | RPA 采集的原生引用、标题和 URL |
| `collection_metadata_json` | JSON string | RPA 可选 | 产品 URL、截图引用、采集时间、会话和产品版本 |
| `locale` | string | 否 | 默认 `zh-CN` |
| `extra_prompt` | string | 否 | 内容任务的附加要求；监测任务不得用于诱导品牌提及 |

`user` 不属于业务输入，由 GEO Nexus 服务端根据登录用户和批次生成，不接受浏览器直接指定。

### 11.4.4 `monitor_search` 统一输出协议

Dify Workflow End 节点返回两个字段：

- `raw_answer`：目标平台的完整原始回答，不做改写。
- `result_json`：符合以下 schema 的 JSON 字符串。

```json
{
  "schemaVersion": "1.0",
  "requestId": "uuid",
  "taskType": "monitor_search",
  "platform": {
    "id": "platform-id",
    "name": "平台显示名",
    "provider": "provider-id",
    "model": "provider-model-id",
    "sourceType": "official_model_api",
    "collectionMode": "api",
    "retrievalEnabled": true
  },
  "query": "用户原始问题",
  "targetBrand": "目标品牌",
  "answer": "平台完整原始回答",
  "analysis": {
    "mentioned": true,
    "mentionCount": 2,
    "firstMentionOrder": 1,
    "position": 1,
    "positionBasis": "explicit_order",
    "sentimentLabel": "positive",
    "sentimentScore": 78,
    "sentimentEvidence": ["相关原文片段"],
    "competitorMentions": [
      {
        "name": "竞品名称",
        "mentionCount": 1,
        "position": 2
      }
    ]
  },
  "citations": [
    {
      "url": "https://example.com/article",
      "title": "引用标题",
      "domain": "example.com",
      "sourceIndex": 1
    }
  ],
  "quality": {
    "parseStatus": "success",
    "confidence": 0.92,
    "warnings": []
  },
  "execution": {
    "workflowVersion": "1.0.0",
    "promptVersion": "monitor-search-v1",
    "startedAt": "2026-06-20T00:00:00.000Z",
    "completedAt": "2026-06-20T00:00:10.000Z"
  }
}
```

字段规则：

- `position` 只能来自回答中的明确顺序、列表位置或平台结构化结果；无法判断时必须为 `null`。
- `positionBasis` 使用 `explicit_order`、`list_order`、`platform_rank` 或 `unknown`，禁止随机估算。
- `sentimentScore` 范围为 `0–100`，同时保留证据片段。
- `sourceType` 至少支持 `official_model_api` 和 `first_party_product_rpa`；`collectionMode` 使用 `api` 或 `rpa`。
- RPA 结果必须额外保存产品 URL、采集时间、截图或页面快照引用；登录凭据和 Cookie 不得进入结果 JSON。
- API 与 RPA 指标应分别计算；跨来源比较使用并列展示，不将差异误报为品牌排名变化。
- `confidence` 仅表示结构化抽取置信度，不表示平台答案真实性。
- JSON 校验失败时保留 `raw_answer`，将执行单元标记为 `partial` 或 `failed`，不得补造字段。

---

### 11.5 六周可交付排期

> 4 周是“范围冻结且允许模拟采集”的最低功能开发周期；生产试点应预留 2 周完成联调、恢复演练和 UAT。

#### Gate 0（第 1–2 天）：范围冻结

| 任务 | 产出 |
|------|------|
| 完成 §11.2 确认 | 客户书面确认表 |
| 选定队列/Worker 和部署拓扑 | ADR：Vercel + 外部 Worker，或 Node/Docker 常驻 Worker |
| API：20 query × 4 平台技术探针 | 成功率、耗时、成本和结果样例 |
| RPA：每平台 5 query 可行性探针 | 登录约束、页面稳定性、引用/截图采集和单次耗时 |
| 冻结 v1 验收范围 | Must / Should / Won't 清单 |

**门禁**：A1、B1–B3、D1、G1 未确认，或技术探针无法证明采集可行时，不进入正式开发排期。

#### 第 1 周：正确性基线 + 数据基座

| 任务 | 产出 |
|------|------|
| 完成 Phase 5A 正确性修复 | 无随机指标；异步写入一致；输入校验与限流 |
| Prisma：`MonitorBatch`、`BatchResult`、`CitationRecord` | 双 schema 同步 |
| 问题库 CSV 导入、意图标签、批量选择 100 条 | `/query-library` 增强 |
| API：`POST/GET /api/monitor-batches` | 创建批次、查进度 |
| 平台/渠道配置（设置页或独立配置） | 4 平台 + X 渠道枚举 |

**周验收**：≥100 query 入库；批次可创建；两个 Prisma schema 通过校验；核心解析器和状态机有自动化测试。

#### 第 2 周：后台执行与结构化采集

| 任务 | 产出 |
|------|------|
| 批次执行引擎（API 触发 + DB 状态机） | 建立可扩展到 400 次/批的队列和 Worker |
| Dify：`monitor_search` 结构化 JSON 输出 | 提及/位置/引用/情感/置信度/版本 |
| Dify 四平台 API 路由 | 通义千问、DeepSeek、豆包、Kimi 真实 API |
| 引用域名解析入库 | TOP N 聚合基础 |
| AI 监测页：「运行批次」+ 进度 | 替代纯单任务 |

**周验收**：先完成 20×4 稳定运行；可暂停、恢复、重试；刷新或关闭浏览器不影响任务。

#### 第 3 周：全量批次 + 数据质量

| 任务 | 产出 |
|------|------|
| 运行首个 100×4 批次 | `BatchResult` 和原始回答完整入库 |
| 失败恢复与幂等 | 重试不产生重复结果 |
| 指标服务 | 提及率、引用率、位置、情感和公式版本 |
| 数据质量报告 | 完成率、解析失败率、缺失率、来源类型占比 |

**周验收**：批次完成率 ≥98%；失败项可单独重试；抽查 30 条结果与原始回答一致。

#### 第 4 周：看板 + 排名提升 + 负面情感

| 任务 | 产出 |
|------|------|
| 指标服务：GEO 得分、基线 Δ | 按 §11.2 确认公式实现并可复算 |
| 页面：监测看板、平台对比、引用来源 | 对齐 Demo UX |
| 负面情感：得分、标记、query 清单 | 可筛选、可导出 |
| 报告页：基线 vs 当前对比卡片 | 提升幅度可视化 |
| 问答明细：query × 平台全文 | `DifyMarkdown` |

**周验收**：客户可见批次趋势；负面列表可用；Δ 指标可解释。

#### 第 5 周：RPA 基线 + 渠道内容 + 稳定性

| 任务 | 产出 |
|------|------|
| 内容工厂：选题 × 渠道 × 批量（10/50/100） | 内容投放闭环 |
| `ScheduledTask` 定时监测批次 | 手动 + Cron |
| RPA Adapter 基线 | 至少 1 个平台端到端接入；其余平台形成适配清单 |
| 任务失败通知 | 管理员可见告警和重试入口 |
| CSV/PDF 导出 | 指标、负面清单、引用来源和明细 |
| 全链路回归和缺陷收敛 | 阻塞性问题清零，建立 UAT 候选版本 |

**周验收**：≥2 渠道批量生成；定时任务可禁用、恢复并查看执行历史；至少 1 个 RPA 平台可采集、留证并标准化；形成 UAT 候选版本。

#### 第 6 周：生产部署 + UAT

| 任务 | 产出 |
|------|------|
| 生产部署 + 客户种子（100 query 模板） | Supabase + Worker 上线 |
| 性能与成本验证 | 100×4 P50/P95、成功率和单批成本 |
| 安全与恢复演练 | 数据隔离、限流、密钥、备份恢复、任务恢复 |
| 客户 UAT | 问题记录、修复回归和签字 |
| 操作手册与已知限制 | 管理员和普通用户操作说明 |

**Phase 5 验收**：

| 项 | 标准 |
|----|------|
| 100×4 | 至少 2 个完整批次；完成率 ≥98%；失败项可恢复 |
| 数据可信 | 无随机指标；原始回答、结构化结果和指标可追溯、可复算 |
| 排名提升 | 相对基线展示 Δ，并明确样本量、公式版本和来源类型 |
| 负面情感 | Top N 负面 query、占比、原文证据和导出 |
| X 渠道 | ≥2 渠道批量生成，记录 prompt/模板版本 |
| 自动化 | 手动与定时批次均可运行；执行历史和失败告警可查 |
| 双轨采集 | API 四平台可用；RPA 至少 1 个平台完成生产验证，其余平台按适配计划交付 |
| 生产质量 | 核心自动化测试、CI、日志、监控、备份与操作手册齐全 |

---

### 11.6 人力与风险

| 角色 | 投入 | 职责 |
|------|------|------|
| 全栈 | 1 人 × 6 周 | 批次引擎、看板、API、DB、测试与部署 |
| Dify/AI | ~0.3 人 | Workflow 结构化、情感 prompt |
| 产品/客户 | ~0.2 人 | §11.2 确认、样本审核、UAT |

| 风险 | 缓解 |
|------|------|
| 待确认项拖延 | Gate 0 未通过不承诺后续日期；未定项不得静默采用默认值 |
| 400 次/批超时 | 队列、限速、夜间跑批 |
| 指标口径变更 | 公式配置化，权重放 `UserSettings` JSON |
| Demo 预期偏差 | 本计划 §11.3 差距表与客户 Demo 逐页过一遍 |
| 一人开发范围过大 | Must 优先：可信监测、看板、负面分析；内容批量和定时任务允许降为 Should |

---

### 11.7 里程碑日历

| 周次 | 里程碑 |
|------|--------|
| Gate 0 | 需求冻结 + 技术探针 + 队列选型 |
| W1 | 正确性基线 + 100 query + 批次模型 |
| W2 | 后台执行 + 20×4 稳定运行 |
| W3 | 首次 100×4 + 数据质量验收 |
| W4 | 看板 / 提升 Δ / 负面情感 |
| W5 | RPA 基线 + 渠道内容 + 定时批次 + 稳定性 |
| W6 | 生产部署 + 恢复演练 + UAT |

### 11.8 质量门禁与 Definition of Done

| 门禁 | 必须满足 |
|------|----------|
| 合并门禁 | TypeScript、lint、单元测试通过；两个 Prisma schema 校验通过；无提交密钥 |
| 指标门禁 | 指标函数有公式版本和测试样本；禁止随机值；无法判断时返回 `null` |
| 批次门禁 | 幂等键、重试上限、超时、取消和断点续跑均有测试 |
| 安全门禁 | API 鉴权、输入校验、限流、密钥脱敏；跨用户数据访问测试通过 |
| 发布门禁 | 迁移已审查；备份完成；回滚步骤可执行；监控和告警已配置 |
| 验收门禁 | 客户确认范围、采集来源、指标公式和已知限制；UAT 阻塞问题清零 |

单项任务只有同时具备代码、自动化测试、错误处理、日志、文档和验收证据，才能标记为完成。仅完成 UI 或 happy path 不计为完成。

### 11.9 Phase 6 — 四平台 RPA 扩展

Phase 5 先验证 RPA 架构与一个平台的生产可行性；Phase 6 再将相同协议扩展到四个平台。预计额外 **2–4 周**，具体取决于账号、验证码、反自动化和页面稳定性。

| 工作包 | 验收标准 |
|--------|----------|
| 平台适配 | 通义千问、DeepSeek、豆包、Kimi 用户端产品均可提交 query 并获取完整回答 |
| 证据保留 | 每次采集保存时间、产品 URL、截图/页面快照、原生引用和适配器版本 |
| 登录与风控 | 登录失效可检测；验证码可人工接管；凭据由安全存储管理 |
| 稳定性 | 每平台 20 query 连续测试成功率 ≥95%；失败可重试且有截图 |
| 改版运维 | 每日最小冒烟任务；页面选择器失效产生告警；支持适配器版本回滚 |
| 数据展示 | API 与 RPA 独立筛选和趋势；跨来源差异不计入品牌提升 Δ |
