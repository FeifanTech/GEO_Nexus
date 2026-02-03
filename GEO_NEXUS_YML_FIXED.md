# ✅ GEO_Nexus.yml 修复完成

## 🔧 修复的问题

### 1. ❌ 应用模式错误 → ✅ 已修复
```yaml
# 修复前
mode: advanced-chat  # ❌ 错误

# 修复后
mode: workflow       # ✅ 正确
```

### 2. ❌ 缺少 query 变量 → ✅ 已添加
```yaml
# 新增变量（第 75-83 行）
- variable: query
  label: 查询内容
  type: paragraph
  required: false
  max_length: 2000
```

### 3. ❌ 变量标签混乱 → ✅ 已规范
```yaml
# 修复前
label: product_name产品名称  # ❌ 中英文混合

# 修复后
variable: product_name       # ✅ 变量名（英文）
label: 产品名称              # ✅ 标签（中文）
hint: '产品的名称'          # ✅ 提示（中文）
```

### 4. ❌ task_type 重复问题 → ✅ 已确保唯一
```yaml
# 第 64-72 行，确保只有一个 task_type 变量
- variable: task_type        # ✅ 只有一个，不重复
  label: 任务类型
  type: text-input
  required: true
```

### 5. ✅ 添加了标准字段
```yaml
# 第 9-11 行
kind: app        # ✅ 必需字段
version: 0.1.3   # ✅ 标准版本
```

---

## 🚀 如何使用修复后的文件

### 方法 1: 更新现有 Dify 应用（推荐）

#### 步骤 1: 导出旧应用（备份）

1. 登录 Dify 控制台
2. 打开现有的 GEO_Nexus 应用
3. 点击右上角 "..." → "导出 DSL"
4. 保存为 `GEO_Nexus_backup.yml`（备份）

#### 步骤 2: 删除旧应用

1. 在应用列表中找到旧应用
2. 点击删除（或者保留备份）

#### 步骤 3: 导入修复后的文件

**方法 A: 手动导入（简单）**
```bash
1. 在 Dify 控制台点击 "创建应用"
2. 选择 "导入 DSL 文件"
3. 上传 GEO_Nexus.yml
4. 配置 LLM 模型（选择 GPT-4 或其他）
5. 保存并发布
```

**方法 B: 使用脚本导入（快速）**
```bash
# 1. 设置 Token
export DIFY_AUTH_TOKEN="your-bearer-token"

# 2. 导入
node scripts/dify-auto-import.js GEO_Nexus.yml

# 或使用 npm 脚本
npm run dify:import GEO_Nexus.yml
```

#### 步骤 4: 获取新的 API Key

1. 在新导入的应用中
2. 进入 "API Access" 页面
3. 复制 API Key

#### 步骤 5: 更新配置

编辑 `.env.local`：
```bash
# 更新为新应用的 API Key
DIFY_API_KEY="app-xxxxxxxxxxxxxxxxxxxxxx"
```

编辑 `src/app/api/dify/route.ts` 第 37 行：
```typescript
// 因为是 workflow 模式，改回 workflow
return "workflow";  // ✅ 使用 workflow
```

#### 步骤 6: 重启并测试

```bash
# 重启服务器
npm run dev

# 访问诊断页面测试
http://localhost:3000/geo-diagnosis
```

---

### 方法 2: 创建新应用（保留旧的）

如果想保留旧应用，可以创建一个新的：

```bash
# 1. 导入为新应用
node scripts/dify-auto-import.js GEO_Nexus.yml

# 2. 在 Dify 中重命名为 "GEO_Nexus_v2"

# 3. 使用新应用的 API Key
DIFY_API_KEY="app-new-key-here"

# 4. 修改代码使用 workflow
return "workflow";
```

---

## 📋 完整的变量列表

修复后的文件包含以下变量（按顺序）：

| 序号 | 变量名 | 标签 | 类型 | 必填 | 说明 |
|------|--------|------|------|------|------|
| 1 | `task_type` | 任务类型 | text-input | ✅ | 任务类型标识符 |
| 2 | `query` | 查询内容 | paragraph | ❌ | 用户查询或问题 |
| 3 | `product_name` | 产品名称 | text-input | ❌ | 产品名称 |
| 4 | `product_json` | 产品JSON数据 | paragraph | ❌ | 产品完整数据 |
| 5 | `extra_prompt` | 额外提示词 | paragraph | ❌ | 额外要求 |
| 6 | `target_brand` | 目标品牌 | text-input | ❌ | 监测目标品牌 |
| 7 | `models` | AI模型列表 | text-input | ❌ | 模型列表 |
| 8 | `review_index` | 评论序号 | text-input | ❌ | 当前评论序号 |
| 9 | `total_reviews` | 评论总数 | text-input | ❌ | 评论总数 |
| 10 | `scenarios` | 评论场景 | text-input | ❌ | 使用场景 |

**关键改进**：
- ✅ `query` 变量现在是 `paragraph` 类型，最大长度 2000
- ✅ 所有变量都有清晰的 `hint` 和 `placeholder`
- ✅ `task_type` 只有一个，不会重复

---

## 🎯 与代码的集成

### 确保代码匹配

编辑 `src/app/api/dify/route.ts`：

```typescript
// 第 34-38 行
function getAppType(_taskType: string): AppType {
  // 修复后的 GEO_Nexus.yml 是 workflow 类型
  return "workflow";  // ✅ 必须是 workflow
}
```

### 测试请求格式

```typescript
// 客户端调用示例
const response = await fetch('/api/dify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    task_type: 'diagnosis_rank',  // ✅ 必需
    query: '请分析这个产品的排名',  // ✅ 现在支持
    inputs: {
      product_name: 'XX面霜',
      product_json: JSON.stringify({...})
    },
    user: 'user-123',
    response_mode: 'streaming'
  })
});
```

---

## ✅ 验证修复成功

### 检查清单

导入成功后，验证以下内容：

- [ ] 应用类型显示为 "Workflow"
- [ ] 开始节点有 10 个变量（包括 query）
- [ ] `task_type` 变量只有一个
- [ ] LLM 节点已配置模型
- [ ] Prompt 模板包含所有变量引用
- [ ] 应用已发布
- [ ] API Key 已获取并配置

### 测试调用

```bash
# 在浏览器控制台测试
fetch('/api/dify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    task_type: 'diagnosis_rank',
    query: '测试产品：某游戏应用',
    inputs: {},
    user: 'test',
    response_mode: 'blocking'
  })
}).then(r => r.json()).then(console.log)
```

**预期结果**：
```json
{
  "workflow_run_id": "...",
  "data": {
    "outputs": {
      "text": "诊断结果..."
    }
  }
}
```

**不应该看到**：
```json
{
  "error": "task_typetask_type is required"  // ❌ 不应该出现
}
```

---

## 📊 修复前后对比

| 项目 | 修复前 | 修复后 |
|------|--------|--------|
| 应用模式 | advanced-chat | workflow |
| query 变量 | ❌ 缺失 | ✅ 已添加 |
| task_type | 可能重复 | ✅ 唯一 |
| 变量标签 | 中英混合 | ✅ 清晰规范 |
| 版本号 | 0.5.0 | 0.1.3 |
| kind 字段 | ❌ 缺失 | ✅ 已添加 |
| 兼容性 | 部分兼容 | ✅ 完全兼容 |

---

## 🆘 如果导入失败

### 常见问题

**问题 1: 模型未配置**
```
解决：导入后手动配置 LLM 节点的模型
1. 点击 LLM 节点
2. 选择模型提供商（OpenAI）
3. 选择模型（gpt-4-turbo-preview）
4. 保存
```

**问题 2: 版本不兼容**
```
解决：确保 Dify 版本 >= 0.6.0
如果是自托管，升级 Dify：
docker compose pull
docker compose up -d
```

**问题 3: 变量引用错误**
```
检查 Prompt 中的变量引用格式：
✅ 正确：{{#start.task_type#}}
❌ 错误：{{task_type}}
```

---

## 💡 下一步

1. **立即导入**：使用修复后的 `GEO_Nexus.yml`
2. **更新代码**：确保 `route.ts` 使用 `"workflow"`
3. **测试功能**：访问诊断页面测试
4. **备份文件**：保存修复前的版本作为参考

---

*GEO_Nexus.yml 修复说明*
*最后更新: 2026-02-03*
