# 🔧 Dify 错误快速修复

## 🐛 当前错误

```json
{
  "code": "invalid_param",
  "message": "task_typetask_type is required in input form",
  "status": 400
}
```

**错误原因**: Dify 应用的开始节点中 `task_type` 变量配置错误：
- ❌ 变量名可能是：`task_typetask_type`（重复）
- ❌ 或者有两个 `task_type` 变量
- ✅ 应该是：`task_type`（只有一个）

---

## ✅ 快速解决方案

### 方案 A: 手动添加变量（5 分钟）

适合：想继续使用现有 Dify 应用

#### 步骤：

1. **登录 Dify 控制台**
   ```
   https://cloud.dify.ai/
   或你的自托管地址
   ```

2. **打开你的应用**
   - 找到当前使用的应用
   - 点击进入编辑模式

3. **编辑开始节点**
   - 点击画布上的「开始」节点
   - 在右侧面板中点击「添加变量」

4. **添加必需变量**

   **变量 1 - task_type** ⭐ 必需
   ```
   变量名: task_type
   类型: 文本输入 (Text Input)
   标签: 任务类型
   必填: ✅ 是
   ```

   **变量 2 - query** （推荐）
   ```
   变量名: query
   类型: 文本输入 (Text Input)
   标签: 查询内容
   必填: ❌ 否
   ```

   **变量 3 - product_json** （可选）
   ```
   变量名: product_json
   类型: 段落 (Paragraph)
   标签: 产品信息
   必填: ❌ 否
   ```

5. **保存并发布**
   - 点击右上角「发布」按钮
   - 等待发布完成

6. **测试**
   - 重启服务器：`npm run dev`
   - 访问诊断页面测试

**完成！** ✅

---

### 方案 B: 导入预配置 Workflow（推荐，10 分钟）

适合：想要完整功能，避免手动配置

#### 优势：
- ✅ 所有变量已配置
- ✅ 包含 LLM 节点和 Prompt
- ✅ 开箱即用
- ✅ 支持复杂任务流程

#### 步骤：

**1. 获取认证 Token**

```bash
# a. 登录 Dify 控制台
# b. 按 F12 打开开发者工具
# c. 切换到 Network 标签
# d. 刷新页面
# e. 找到任意请求，复制 Authorization header 中的 Bearer token
```

**2. 设置环境变量**

```bash
export DIFY_AUTH_TOKEN="eyJhbGci..."  # 你的 token
```

**3. 导入 Workflow**

```bash
# 方法 1: 使用 npm 脚本（推荐）
npm run dify:import:simple

# 方法 2: 直接运行脚本
node scripts/dify-auto-import.js dify-workflow-geo-diagnosis-simple.yml
```

**4. 查看导入结果**

成功后会显示：
```
✅ 导入成功!

应用信息:
  - 应用 ID: abc123
  - 应用名称: GEO Nexus 诊断工具
  - 导入状态: completed

🎉 应用已成功创建并可以使用!

访问: https://cloud.dify.ai/app/abc123/overview
```

**5. 获取新的 API Key**

```bash
# 在 Dify 控制台中：
# 1. 打开刚导入的应用
# 2. 左侧菜单点击 "API Access"
# 3. 点击 "创建 API Key"
# 4. 复制 API Key（格式：app-xxxxxxxxxxxxxxxxxxxxxx）
```

**6. 更新环境变量**

编辑 `.env.local` 文件：
```bash
# Dify API 配置
DIFY_API_KEY="app-xxxxxxxxxxxxxxxxxxxxxx"  # 新的 API Key
DIFY_API_BASE_URL="https://api.dify.ai/v1"
```

**7. 修改代码（使用 Workflow）**

编辑 `src/app/api/dify/route.ts` 第 37 行：

```typescript
// 从这个：
return "chat";

// 改为这个：
return "workflow";
```

**8. 重启服务器**

```bash
npm run dev
```

**9. 测试**

```bash
# 访问诊断页面
http://localhost:3000/geo-diagnosis

# 选择产品
# 点击"开始诊断"
# 应该看到流式输出的诊断结果 ✅
```

**完成！** 🎉

---

## 🔍 验证修复

### 检查清单

- [ ] Dify 应用的开始节点包含 `task_type` 变量
- [ ] `.env.local` 中的 `DIFY_API_KEY` 是正确的
- [ ] `route.ts` 中的应用类型匹配 Dify 应用（chat 或 workflow）
- [ ] 服务器已重启
- [ ] 浏览器控制台没有错误

### 测试命令

```bash
# 1. 检查环境变量
cat .env.local | grep DIFY

# 2. 检查服务器日志
# 应该看到：
[Dify API] Task: diagnosis_rank, Type: chat/workflow, Endpoint: /xxx

# 3. 检查浏览器控制台
# 不应该有 400 错误
```

---

## 🆘 仍然失败？

### 调试步骤

**1. 检查完整的错误信息**

在浏览器控制台查看：
```javascript
// 应该看到详细的错误
{
  "error": "Dify API error",
  "status": 400,
  "details": "..."
}
```

**2. 验证 Dify 应用配置**

在 Dify 控制台中：
1. 打开应用
2. 点击「开始」节点
3. 确认右侧面板中有 `task_type` 变量
4. 确认应用已发布（不是草稿状态）

**3. 测试 API Key**

```bash
# 直接测试 Dify API
curl -X POST "https://api.dify.ai/v1/chat-messages" \
  -H "Authorization: Bearer $DIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "inputs": {
      "task_type": "test"
    },
    "query": "测试",
    "user": "test-user",
    "response_mode": "blocking"
  }'
```

**4. 查看服务器日志**

```bash
# 在运行 npm run dev 的终端中查看
# 应该看到详细的错误堆栈
```

---

## 📚 相关文档

| 文档 | 用途 |
|------|------|
| [DIFY_CONFIGURATION_GUIDE.md](./DIFY_CONFIGURATION_GUIDE.md) | 完整配置指南 |
| [DIFY_AUTO_IMPORT_GUIDE.md](./DIFY_AUTO_IMPORT_GUIDE.md) | API 自动导入 |
| [DIFY_COMPLETE_SOLUTION.md](./DIFY_COMPLETE_SOLUTION.md) | 完整解决方案 |
| [QUICK_START_DIFY.md](./QUICK_START_DIFY.md) | 快速开始 |

---

## 💡 推荐选择

### 如果你是新手 → 方案 A
手动添加变量，简单直接

### 如果你想要完整功能 → 方案 B
导入预配置 Workflow，功能强大

### 如果都不行 → 联系支持
- 查看 [DIFY_IMPORT_ERROR_FIX.md](./DIFY_IMPORT_ERROR_FIX.md)
- 或者提交 Issue

---

*快速修复指南 - GEO Nexus Platform*
*最后更新: 2026-02-03*
