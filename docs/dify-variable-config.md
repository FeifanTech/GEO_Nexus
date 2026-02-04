# Dify 开始节点变量配置

## ✅ 正确的配置

### 变量 1: task_type（必需）

```
字段名 (Field)      : task_type        ← 这个必须是英文
标签 (Label)        : 任务类型          ← 这个可以是中文
类型 (Type)         : text-input
必填 (Required)     : ✅ 是
默认值 (Default)    : (留空)
描述 (Description)  : 选择要执行的诊断任务类型
```

**重要**:
- ❌ 不要写成：`task_typetask_type`
- ❌ 不要写成：`任务类型`
- ✅ 必须是：`task_type`

---

### 变量 2: query（推荐）

```
字段名 (Field)      : query
标签 (Label)        : 查询内容
类型 (Type)         : text-input
必填 (Required)     : ❌ 否
默认值 (Default)    : (留空)
描述 (Description)  : 输入要诊断的产品信息或查询内容
```

---

### 变量 3: product_json（可选）

```
字段名 (Field)      : product_json
标签 (Label)        : 产品信息
类型 (Type)         : paragraph
必填 (Required)     : ❌ 否
默认值 (Default)    : (留空)
描述 (Description)  : 产品的完整 JSON 数据
```

---

## 📸 配置截图示例

在 Dify 开始节点的变量配置中，应该看到类似这样：

```
┌─────────────────────────────────────────┐
│  变量配置                                │
├─────────────────────────────────────────┤
│                                         │
│  变量 1                                  │
│  ┌─────────────────────────────────┐   │
│  │ 变量名: task_type               │   │
│  │ 标签:   任务类型                │   │
│  │ 类型:   文本输入                │   │
│  │ 必填:   ✅                      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  变量 2                                  │
│  ┌─────────────────────────────────┐   │
│  │ 变量名: query                   │   │
│  │ 标签:   查询内容                │   │
│  │ 类型:   文本输入                │   │
│  │ 必填:   ❌                      │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

---

## ❌ 常见错误

### 错误 1: 变量名使用中文

```
❌ 错误：
变量名: 任务类型
标签:   task_type

✅ 正确：
变量名: task_type
标签:   任务类型
```

### 错误 2: 变量名重复

```
❌ 错误：
变量名: task_typetask_type

✅ 正确：
变量名: task_type
```

### 错误 3: 有多个同名变量

```
❌ 错误：
- 变量 1: task_type
- 变量 2: task_type  ← 删除这个

✅ 正确：
- 变量 1: task_type  ← 只保留一个
```

---

## 🔧 修复后的测试

### 1. 保存并发布应用

点击右上角的「发布」按钮

### 2. 重启服务器

```bash
npm run dev
```

### 3. 测试 API

```bash
# 在浏览器控制台执行：
fetch('/api/dify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    task_type: 'diagnosis_rank',
    inputs: {
      query: '测试产品'
    },
    user: 'test-user',
    response_mode: 'blocking'
  })
}).then(r => r.json()).then(console.log)
```

### 4. 检查结果

应该看到：
```json
{
  "answer": "诊断结果...",
  "conversation_id": "..."
}
```

而不是：
```json
{
  "error": "task_typetask_type is required"
}
```

---

## 💡 如果还是不行

### 选项 1: 删除并重新创建变量

1. 在 Dify 开始节点中删除所有 task_type 相关的变量
2. 点击「添加变量」
3. 按照上面的正确配置重新添加
4. 保存并发布

### 选项 2: 使用预配置的 Workflow

这样可以避免手动配置错误：

```bash
# 1. 设置 Token
export DIFY_AUTH_TOKEN="your-token"

# 2. 导入预配置的 Workflow
npm run dify:import:simple

# 3. 使用新应用的 API Key
# 更新 .env.local 中的 DIFY_API_KEY

# 4. 修改 route.ts（如果导入的是 Workflow）
# 第 37 行改为: return "workflow";

# 5. 重启服务器
npm run dev
```

---

*变量配置指南 - GEO Nexus Platform*
