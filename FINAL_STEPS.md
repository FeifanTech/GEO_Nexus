# 🎯 最终操作步骤

## ✅ 已完成的工作

1. ✅ **修复了 GEO_Nexus.yml**
   - 修正应用模式：`advanced-chat` → `workflow`
   - 添加缺失的 `query` 变量
   - 规范所有变量标签和配置
   - 确保 `task_type` 只有一个，不重复
   - 添加标准字段：`kind: app`、`version: 0.1.3`

2. ✅ **更新了代码**
   - `route.ts` 改为使用 `workflow` 模式
   - 匹配修复后的 GEO_Nexus.yml

3. ✅ **创建了完整文档**
   - 修复说明：[GEO_NEXUS_YML_FIXED.md](./GEO_NEXUS_YML_FIXED.md)
   - 错误修复：[DIFY_QUICK_FIX.md](./DIFY_QUICK_FIX.md)
   - 变量配置：[dify-variable-config.md](./dify-variable-config.md)
   - 完整方案：[DIFY_COMPLETE_SOLUTION.md](./DIFY_COMPLETE_SOLUTION.md)

---

## 🚀 接下来要做什么（3 个选项）

### 选项 1: 导入修复后的 GEO_Nexus.yml（推荐）⭐

**优势**：
- ✅ 所有配置已优化
- ✅ 变量定义完整
- ✅ Prompt 模板已配置
- ✅ 代码已匹配

**步骤**（5-10 分钟）：

```bash
# 1. 导入工作流
# 方法 A: 手动导入（简单）
登录 Dify 控制台
→ 创建应用
→ 导入 DSL 文件
→ 选择 GEO_Nexus.yml
→ 配置 LLM 模型（GPT-4）
→ 发布

# 方法 B: 使用脚本（快速）
export DIFY_AUTH_TOKEN="your-bearer-token"
node scripts/dify-auto-import.js GEO_Nexus.yml

# 2. 获取 API Key
在 Dify 控制台 → API Access → 复制 API Key

# 3. 更新 .env.local
DIFY_API_KEY="app-xxxxxxxxxxxxxxxxxxxxxx"

# 4. 重启服务器
npm run dev

# 5. 测试
访问 http://localhost:3000/geo-diagnosis
```

---

### 选项 2: 手动修复现有应用（中等难度）

如果你想保留现有的 Dify 应用：

**步骤**：

1. **登录 Dify 控制台**

2. **打开现有应用**

3. **编辑开始节点**
   - 删除所有变量
   - 按照 [dify-variable-config.md](./dify-variable-config.md) 重新添加
   - **关键**：确保 `task_type` 只有一个，变量名是 `task_type`（不是 `task_typetask_type`）
   - **重要**：添加 `query` 变量

4. **验证变量**
   ```
   应该有 10 个变量：
   ✅ task_type
   ✅ query          ← 必须有
   ✅ product_name
   ✅ product_json
   ✅ extra_prompt
   ✅ target_brand
   ✅ models
   ✅ review_index
   ✅ total_reviews
   ✅ scenarios
   ```

5. **保存并发布**

6. **重启服务器**
   ```bash
   npm run dev
   ```

7. **测试**

---

### 选项 3: 使用简化版 Workflow（最简单）

如果你想要最简单的版本：

**步骤**：

```bash
# 1. 导入简化版
export DIFY_AUTH_TOKEN="your-token"
npm run dify:import:simple

# 2. 获取 API Key
复制新应用的 API Key

# 3. 更新 .env.local
DIFY_API_KEY="app-new-key"

# 4. 重启
npm run dev
```

**注意**：简化版只有 3 个节点，功能较少，但最稳定。

---

## 📋 验证检查清单

完成后，请验证：

### Dify 控制台检查
- [ ] 应用类型显示为 "Workflow"（不是 Chatflow）
- [ ] 开始节点有 10 个变量
- [ ] `task_type` 变量只有 1 个
- [ ] `task_type` 的变量名是 `task_type`（检查拼写）
- [ ] 有 `query` 变量
- [ ] LLM 节点已配置模型
- [ ] 应用已发布（不是草稿）

### 代码检查
- [ ] `.env.local` 中的 `DIFY_API_KEY` 是正确的
- [ ] `route.ts` 第 37 行是 `return "workflow";`
- [ ] 服务器已重启

### 功能测试
- [ ] 访问 `http://localhost:3000/geo-diagnosis`
- [ ] 选择产品
- [ ] 点击"开始诊断"
- [ ] 能看到流式输出的诊断结果
- [ ] 浏览器控制台没有错误

---

## 🔍 测试命令

### 1. 检查环境变量

```bash
cat .env.local | grep DIFY
# 应该看到：
# DIFY_API_KEY="app-xxxxxxxxxxxxxxxxxxxxxx"
# DIFY_API_BASE_URL="https://api.dify.ai/v1"
```

### 2. 测试 API 调用

在浏览器控制台执行：

```javascript
fetch('/api/dify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    task_type: 'diagnosis_rank',
    query: '测试产品：某游戏应用，排名第 150 位',
    inputs: {
      product_name: '测试游戏'
    },
    user: 'test-user',
    response_mode: 'blocking'
  })
}).then(r => r.json()).then(console.log)
```

**预期成功响应**：
```json
{
  "workflow_run_id": "...",
  "data": {
    "outputs": {
      "text": "诊断结果内容..."
    }
  }
}
```

**不应该看到**：
```json
{
  "error": "task_typetask_type is required"  // ❌
}
```
或
```json
{
  "code": "not_workflow_app"  // ❌
}
```

---

## 🆘 如果还是失败

### 调试步骤

1. **查看服务器日志**
   ```bash
   # 在运行 npm run dev 的终端中查看
   # 应该看到：
   [Dify API] Task: diagnosis_rank, Type: workflow, Endpoint: /workflows/run
   ```

2. **查看浏览器控制台**
   - 按 F12 打开开发者工具
   - 切换到 Console 标签
   - 查看是否有错误

3. **检查 Dify 应用**
   - 确认应用类型是 Workflow
   - 确认应用已发布
   - 确认 API Key 正确

4. **重新导入**
   ```bash
   # 如果问题持续，删除现有应用
   # 重新导入 GEO_Nexus.yml
   export DIFY_AUTH_TOKEN="your-token"
   node scripts/dify-auto-import.js GEO_Nexus.yml
   ```

---

## 💡 推荐路径（最快成功）

```bash
# 第 1 步：导入修复后的文件
export DIFY_AUTH_TOKEN="your-bearer-token"
node scripts/dify-auto-import.js GEO_Nexus.yml

# 第 2 步：获取 API Key（在 Dify 控制台）

# 第 3 步：更新配置
# 编辑 .env.local，更新 DIFY_API_KEY

# 第 4 步：重启
npm run dev

# 第 5 步：测试
# 访问 http://localhost:3000/geo-diagnosis
```

**预计时间**: 5-10 分钟
**成功率**: 95%+

---

## 📚 相关文档

| 文档 | 用途 |
|------|------|
| [GEO_NEXUS_YML_FIXED.md](./GEO_NEXUS_YML_FIXED.md) | 详细的修复说明 |
| [DIFY_QUICK_FIX.md](./DIFY_QUICK_FIX.md) | 错误快速修复 |
| [DIFY_AUTO_IMPORT_GUIDE.md](./DIFY_AUTO_IMPORT_GUIDE.md) | API 自动导入 |
| [dify-variable-config.md](./dify-variable-config.md) | 变量配置参考 |

---

## ✅ 成功标志

当你看到以下情况时，说明已经成功：

1. ✅ 在 Dify 控制台中，应用类型显示为 "Workflow"
2. ✅ 开始节点有完整的 10 个变量
3. ✅ `task_type` 变量唯一且拼写正确
4. ✅ 服务器日志显示：`Type: workflow, Endpoint: /workflows/run`
5. ✅ 诊断页面可以正常流式输出结果
6. ✅ 浏览器控制台没有 400/500 错误

---

*最终操作步骤 - GEO Nexus Platform*
*最后更新: 2026-02-03*
