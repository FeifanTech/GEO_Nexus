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
| 0 | project.md、README、分支 | 🔄 进行中 | |
| 1 | NextAuth、注册、middleware、API 鉴权 | ⬜ 待开始 | |
| 2 | 全部 Store → API，移除 persist | ⬜ 待开始 | |
| 3 | Dify Workflow 对齐 | ⬜ 待开始 | |
| 4 | 种子数据、通用部署说明、交付清单 | ⬜ 待开始 | |

---

## 三、任务清单

### Phase 0 — 基线
- [x] 创建 `project.md`
- [ ] README 指向 `project.md`
- [ ] 分支 `feat/first-customer-delivery`

### Phase 1 — 认证
- [ ] 安装 `next-auth`、`@auth/prisma-adapter`、`bcryptjs`
- [ ] `src/auth.ts` + `/api/auth/[...nextauth]`
- [ ] `POST /api/auth/register`
- [ ] `/login`、`/register` 页面
- [ ] `middleware.ts` 保护业务路由
- [ ] `requireUserId()` 替换全部 `getTempUserId()`
- [ ] 删除 `auth-temp.ts`
- [ ] AppShell：登录页不显示 Sidebar

### Phase 2 — 数据入库
- [ ] `useCompetitorStore` → `/api/competitors`
- [ ] `useQueryStore` → `/api/queries`
- [ ] `useTaskStore` → `/api/tasks`
- [ ] `useMonitorStore` → `/api/monitor-tasks`
- [ ] 新增 `/api/diagnosis-records` + `useDiagnosisStore`
- [ ] 新增 `/api/content-records` + `useContentStore`
- [ ] 新增 `/api/settings` + `useSettingsStore`
- [ ] 移除全部 `zustand/persist` 与业务 `localStorage`
- [ ] Onboarding 状态写入 `UserSettings`

### Phase 3 — Dify
- [ ] `route.ts` 固定 `workflow` + `/workflows/run`
- [ ] 从 DB 读取 `difyApiKey` / `difyBaseUrl`
- [ ] 三类任务联调通过

### Phase 4 — 交付
- [ ] `scripts/seed.ts` 演示数据
- [ ] `docs/DEPLOYMENT.md` 或本文件「部署」章节
- [ ] `npm run build` 通过
- [ ] 交付验收清单签字项

---

## 四、决策记录

| 日期 | 决策 |
|------|------|
| 2026-05-26 | 进度统一维护 `project.md`；认证用 NextAuth Credentials + JWT |
| 2026-05-26 | Dify 与 `GEO_Nexus.yml` 对齐为 Workflow 模式 |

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

## 七、通用部署要点（摘要）

详见 Phase 4 展开的「部署」章节。

1. **环境变量**：`DATABASE_URL`、`DIRECT_URL`、`NEXTAUTH_SECRET`、`NEXTAUTH_URL`
2. **构建**：`npm ci && npm run db:generate && npm run build`
3. **迁移**：`npm run db:push` 或 `db:migrate`
4. **进程**：`npm start`（端口 3000）或 Docker
5. **反向代理**：Nginx/Caddy 配置 HTTPS 与 `NEXTAUTH_URL`

---

## 八、变更日志

| 日期 | 摘要 |
|------|------|
| 2026-05-26 | 创建 `project.md`，确认需求，开工 `feat/first-customer-delivery` |
