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
| 3 | Dify Workflow 对齐 | ⬜ 待开始 | |
| 4 | 种子数据、通用部署说明、交付清单 | ⬜ 待开始 | |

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
- [ ] `route.ts` 固定 `workflow` + `/workflows/run`
- [ ] 从 DB 读取 `difyApiKey` / `difyBaseUrl`（禁止前端传 Key 为主路径）
- [ ] 三类任务联调通过

### Phase 4 — 交付
- [ ] `scripts/seed.ts` 演示数据
- [ ] 本文件「部署」章节完善
- [ ] 交付验收清单签字项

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

## 六、第一客户交付清单（Phase 4 填写）

- [ ] 生产 URL：_
- [ ] 管理员账号：_
- [ ] 验收：登录 → 产品 → 诊断 → 内容 → 报告
- [ ] DB 备份说明已交付

---

## 七、环境变量（交付必填）

```bash
DATABASE_URL=          # Supabase / PostgreSQL
DIRECT_URL=              # Prisma migrate 用（可与 DATABASE_URL 相同）
AUTH_SECRET=             # openssl rand -base64 32
NEXTAUTH_URL=            # 生产站点 URL，如 https://geo.example.com
```

可选（Phase 3 后 Dify Key 以数据库为准）：

```bash
DIFY_API_BASE_URL=https://api.dify.ai/v1
```

---

## 八、通用部署要点

1. **安装**：`npm ci && npm run db:generate && npm run build`
2. **迁移**：`npm run db:push` 或 `npm run db:migrate`
3. **启动**：`npm start`（默认 3000）或 Docker
4. **反向代理**：Nginx/Caddy 配置 HTTPS；`NEXTAUTH_URL` 必须与对外 URL 一致
5. **首账号**：访问 `/register` 注册；或使用 Phase 4 `npm run db:seed`

---

## 九、变更日志

| 日期 | 摘要 |
|------|------|
| 2026-05-26 | 创建 `project.md`，确认需求，开工 `feat/first-customer-delivery` |
| 2026-05-26 | 提交 d4b64f2：NextAuth、Store 迁 API、project.md |
| 2026-05-26 | **Phase 1 收尾**：删 auth-temp、middleware API 401、Dify 鉴权、设置页清库走 API、build 通过 |
