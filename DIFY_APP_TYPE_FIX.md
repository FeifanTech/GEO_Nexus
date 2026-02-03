# 🔧 Dify "not_workflow_app" 错误修复

## 🐛 错误信息

```json
{
  "code": "not_workflow_app",
  "message": "Please check if your app mode matches the right API route.",
  "status": 400
}
```

## 🎯 问题原因

**你的代码正在调用 `/workflows/run` 端点（workflow 模式），但你在 Dify 中使用的应用是其他类型（chat 或 chatflow）。**

---

## ✅ 解决方案（选择一个）

### 方案 A：使用现有应用（临时方案，5分钟）⚡

如果你想快速让系统运行起来，使用现有的 Dify 应用：

#### 步骤 1: 确认你的 Dify 应用类型

1. 登录 Dify 控制台：https://cloud.dify.ai/
2. 打开你当前使用的应用（API Key 对应的应用）
3. 查看应用类型：
   - **Chatflow**（对话流）→ 使用 chat 模式
   - **Workflow**（工作流）→ 使用 workflow 模式
   - **Agent** → 使用 chat 模式

#### 步骤 2: 修改代码匹配应用类型

**如果是 Chatflow 或 Agent**，编辑 `src/app/api/dify/route.ts` 第 37 行：

```typescript
// 修改前（当前）：
return "workflow";

// 修改为：
return "chat";
```

**如果是 Workflow**，保持不变（已经是 workflow）。

#### 步骤 3: 添加必需的变量

无论什么类型，都需要在 Dify 应用的开始节点添加 `task_type` 变量：

1. 打开你的 Dify 应用
2. 点击「开始」节点
3. 添加变量：
   ```
   变量名: task_type
   类型: 文本输入 (Text Input)
   必填: ✅ 是
   ```
4. 点击「发布」

#### 步骤 4: 重启服务器

```bash
# 停止当前服务器 (Ctrl+C)
npm run dev
```

#### 步骤 5: 测试

访问诊断页面，选择产品，点击"开始诊断"。

---

### 方案 B：导入预配置 Workflow（推荐，完整功能，10分钟）⭐

如果你想要完整的功能和正确的配置：

#### 步骤 1: 确认 GEO_Nexus.yml

检查项目根目录的 `GEO_Nexus.yml` 文件，确认包含：

```yaml
app:
  mode: workflow  # 必须是 workflow
  name: GEO_Nexus

kind: app
version: 0.1.3
```

#### 步骤 2: 导入到 Dify

**方法 1: 使用 Dify 控制台手动导入**

1. 登录 Dify 控制台
2. 点击右上角「创建应用」
3. 选择「从 DSL 文件导入」
4. 上传 `GEO_Nexus.yml` 文件
5. 等待导入完成

**方法 2: 使用 API 自动导入（推荐）**

```bash
# 1. 获取认证 Token（从浏览器开发者工具）
export DIFY_AUTH_TOKEN="eyJhbGci..."

# 2. 导入 workflow
npm run dify:import:simple

# 或直接运行：
node scripts/dify-auto-import.js GEO_Nexus.yml
```

#### 步骤 3: 获取新应用的 API Key

1. 在 Dify 控制台打开刚导入的应用
2. 左侧菜单点击 **"API Access"**
3. 点击 **"创建 API Key"**
4. 复制 API Key（格式：`app-xxxxxxxxxxxxxxxxxxxxxx`）

#### 步骤 4: 更新设置页面的 API Key

1. 访问：http://localhost:3000/settings
2. 找到 "Dify API 配置"
3. 将新的 API Key 粘贴进去
4. 点击"保存设置"

#### 步骤 5: 确认代码是 workflow 模式

检查 `src/app/api/dify/route.ts` 第 37 行应该是：

```typescript
return "workflow";  // ✅ 正确
```

#### 步骤 6: 重启服务器

```bash
npm run dev
```

#### 步骤 7: 测试

访问诊断页面测试功能。

---

## 🔍 排查步骤

### 1. 检查当前使用的应用类型

在浏览器控制台运行：

```javascript
// 检查设置中的 API Key
const settings = JSON.parse(localStorage.getItem('geo-nexus-settings') || '{}');
console.log('API Key:', settings.state?.settings?.difyApiKey);
console.log('Base URL:', settings.state?.settings?.difyBaseUrl);
```

然后在 Dify 控制台中：
1. 找到这个 API Key 对应的应用
2. 查看应用类型（Workflow / Chatflow / Agent）

### 2. 检查代码配置

```bash
# 查看当前配置
grep -n "return" src/app/api/dify/route.ts | grep -A 2 "getAppType"
```

应该看到：
```
37:  return "workflow";  // 或 "chat"
```

### 3. 测试 API

```bash
# 替换成你的 API Key
export DIFY_API_KEY="app-xxxxxx"

# 测试 workflow 端点
curl -X POST "https://api.dify.ai/v1/workflows/run" \
  -H "Authorization: Bearer $DIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "inputs": {"task_type": "test"},
    "user": "test",
    "response_mode": "blocking"
  }'

# 测试 chat 端点
curl -X POST "https://api.dify.ai/v1/chat-messages" \
  -H "Authorization: Bearer $DIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "inputs": {"task_type": "test"},
    "query": "test",
    "user": "test",
    "response_mode": "blocking"
  }'
```

哪个成功了，就应该使用哪个模式。

---

## 📋 对照表

| Dify 应用类型 | API 端点 | route.ts 配置 |
|--------------|----------|--------------|
| **Workflow** | `/workflows/run` | `return "workflow";` |
| **Chatflow** | `/chat-messages` | `return "chat";` |
| **Agent** | `/chat-messages` | `return "chat";` |
| **Completion** | `/completion-messages` | `return "completion";` |

---

## 💡 常见问题

### Q1: 我应该选择哪个方案？

**如果你想快速测试**：方案 A（使用现有应用）
- 优点：快速，不需要重新导入
- 缺点：需要手动配置变量

**如果你想要完整功能**：方案 B（导入 Workflow）
- 优点：所有配置都正确，功能完整
- 缺点：需要额外步骤

### Q2: 我的应用是 Chatflow，能正常工作吗？

**可以！** Chatflow 也支持所有功能。只需要：
1. 将 route.ts 改为 `return "chat";`
2. 在开始节点添加 `task_type` 变量
3. 确保 LLM 节点配置了 system prompt

### Q3: 我已经导入了 GEO_Nexus.yml，为什么还报错？

可能原因：
1. ❌ 你在设置页面使用的是**旧应用的 API Key**
2. ✅ 需要使用**新导入应用的 API Key**

解决：
- 在 Dify 控制台打开新应用
- 获取新应用的 API Key
- 在设置页面更新 API Key

### Q4: 两个方案可以共存吗？

不建议。选择一个：
- **方案 A**：使用现有应用，改代码适配
- **方案 B**：导入新应用，使用新 API Key

---

## 🚀 快速诊断命令

运行这个脚本快速检查配置：

```bash
cat > check-dify-config.sh << 'EOF'
#!/bin/bash

echo "=== Dify 配置检查 ==="
echo ""

# 检查代码配置
echo "1. 检查代码配置:"
grep "return" src/app/api/dify/route.ts | grep -A 1 "getAppType" | tail -1

echo ""
echo "2. 检查环境变量:"
grep "DIFY_API_KEY" .env.local | head -1

echo ""
echo "3. 检查 GEO_Nexus.yml:"
grep "mode:" GEO_Nexus.yml | head -1

echo ""
echo "4. 检查浏览器设置 (运行后打开浏览器控制台):"
echo "localStorage.getItem('geo-nexus-settings')"

echo ""
echo "=== 建议 ==="
echo "如果 route.ts 返回 'workflow'，确保："
echo "  - Dify 应用类型是 Workflow"
echo "  - 使用的是 Workflow 应用的 API Key"
echo ""
echo "如果 Dify 应用是 Chatflow，修改 route.ts 为 'chat'"
EOF

chmod +x check-dify-config.sh
./check-dify-config.sh
```

---

## 📞 需要帮助？

如果以上方案都不行，提供以下信息：

1. 你的 Dify 应用类型（Workflow / Chatflow / Agent）
2. `src/app/api/dify/route.ts` 第 37 行的内容
3. 是否已经导入 GEO_Nexus.yml
4. 完整的错误信息

---

*应用类型修复指南 - GEO Nexus Platform*
*最后更新: 2026-02-03*
