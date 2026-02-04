# Dify API Key 配置系统

## ✅ 配置方式

Dify API Key 现在支持两种配置方式，优先级从高到低：

### 1. 设置页面配置（推荐）✨

**优先级：高**

- **配置位置**：设置页面（Settings）→ Dify API 配置
- **存储方式**：localStorage (通过 useSettingsStore)
- **适用场景**：
  - 多用户环境
  - 动态切换 API Key
  - 不想暴露敏感信息在代码中
  - 测试不同的 Dify 应用

**配置步骤**：

1. 访问设置页面：`http://localhost:3000/settings`
2. 找到 "Dify API 配置" 部分
3. 填写以下信息：
   - **Dify API Key**：从 Dify 控制台获取（格式：`app-xxxxxxxxxxxxxxxxxxxxxx`）
   - **Dify API Base URL**：API 基础地址（默认：`https://api.dify.ai/v1`）
4. 点击"保存设置"
5. 刷新页面，开始使用

### 2. 环境变量配置（备用）

**优先级：低**

- **配置位置**：`.env.local` 文件
- **存储方式**：服务器端环境变量
- **适用场景**：
  - 单用户环境
  - 固定的 API Key
  - 服务器端统一配置

**配置步骤**：

编辑 `.env.local` 文件：

```bash
# Dify API 配置
DIFY_API_KEY="app-xxxxxxxxxxxxxxxxxxxxxx"
DIFY_API_BASE_URL="https://api.dify.ai/v1"
```

---

## 🔧 技术架构

### 数据流

```
设置页面 (Settings)
    ↓
保存到 localStorage
    ↓
useSettingsStore (Zustand)
    ↓
页面组件读取 settings
    ↓
传递给 /api/dify 路由
    ↓
API 路由优先使用请求中的 API Key
    ↓
调用 Dify API
```

### 优先级策略

API 路由 (`src/app/api/dify/route.ts`) 使用以下优先级：

```typescript
// 1. 优先使用请求中传递的 API Key（来自设置页面）
const apiKey = body.dify_api_key || DIFY_API_KEY;
const baseUrl = body.dify_base_url || DIFY_API_BASE_URL;

// 2. 如果请求中没有，回退到环境变量
```

---

## 📁 相关文件

### 1. 设置存储

- **文件**：`src/store/useSettingsStore.ts`
- **作用**：Zustand store，持久化存储设置到 localStorage
- **关键字段**：
  ```typescript
  interface SystemSettings {
    difyApiKey: string;
    difyBaseUrl: string;
    // ... 其他设置
  }
  ```

### 2. 设置页面

- **文件**：`src/app/settings/page.tsx`
- **作用**：提供 UI 界面配置 Dify API Key
- **关键功能**：
  - 输入 API Key（支持显示/隐藏）
  - 输入 Base URL
  - 保存到 localStorage

### 3. API 路由

- **文件**：`src/app/api/dify/route.ts`
- **作用**：统一 Dify API 调用入口
- **关键逻辑**：
  ```typescript
  // Line 63-64
  const apiKey = body.dify_api_key || DIFY_API_KEY;
  const baseUrl = body.dify_base_url || DIFY_API_BASE_URL;
  ```

### 4. Dify 客户端

- **文件**：`src/lib/dify-client.ts`
- **作用**：封装 Dify API 调用
- **支持参数**：
  ```typescript
  export interface DifyRequestParams {
    task_type: TaskType;
    inputs: Record<string, string>;
    // 支持传递 API 配置
    dify_api_key?: string;
    dify_base_url?: string;
  }
  ```

### 5. 使用 Dify 的页面

#### GEO 诊断页面

- **文件**：`src/app/geo-diagnosis/page.tsx`
- **实现**：
  ```typescript
  // Line 7: 导入 settings store
  import { useSettingsStore } from "@/store/useSettingsStore";

  // Line 79: 获取 settings
  const { settings } = useSettingsStore();

  // Line 141-148: 检查 API Key
  if (!settings.difyApiKey) {
    toast({
      title: "未配置 API Key",
      description: "请先在设置页面配置 Dify API Key",
      variant: "destructive",
    });
    return;
  }

  // Line 169-170: 传递 API Key
  dify_api_key: settings.difyApiKey,
  dify_base_url: settings.difyBaseUrl,
  ```

#### 内容工厂页面

- **文件**：`src/app/content-factory/page.tsx`
- **实现**：同上（已更新）

---

## 🚀 使用指南

### 新用户快速开始

1. **启动应用**
   ```bash
   npm run dev
   ```

2. **访问设置页面**
   ```
   http://localhost:3000/settings
   ```

3. **配置 Dify API Key**
   - 从 Dify 控制台获取 API Key
   - 填写到设置页面
   - 保存设置

4. **开始使用**
   - 访问 GEO 诊断页面
   - 访问内容工厂页面
   - 所有功能自动使用设置中的 API Key

### 切换 API Key

如果需要切换到不同的 Dify 应用：

1. 访问设置页面
2. 更新 API Key
3. 保存设置
4. 刷新页面
5. 新的 API Key 立即生效

---

## 🔍 故障排查

### 问题 1: "未配置 API Key" 错误

**原因**：settings.difyApiKey 为空

**解决方案**：
1. 访问设置页面
2. 确保填写了 Dify API Key
3. 点击"保存设置"
4. 刷新页面重试

### 问题 2: API 调用失败，返回 401

**原因**：API Key 无效或过期

**解决方案**：
1. 登录 Dify 控制台
2. 检查 API Key 是否有效
3. 如果过期，创建新的 API Key
4. 在设置页面更新 API Key
5. 重试

### 问题 3: API 调用失败，返回 400

**原因**：可能是 Dify 应用配置问题

**解决方案**：
1. 检查 GEO_Nexus.yml 是否已导入到 Dify
2. 确认应用类型为 "workflow"
3. 确认开始节点包含所有必需变量
4. 参考 [DIFY_QUICK_FIX.md](./DIFY_QUICK_FIX.md)

### 问题 4: 设置保存后刷新页面丢失

**原因**：localStorage 被清除或浏览器隐私模式

**解决方案**：
1. 确认不在隐私/无痕模式
2. 检查浏览器是否允许 localStorage
3. 尝试清除浏览器缓存后重新保存

---

## 💡 最佳实践

### 1. 安全性

- ✅ **推荐**：在设置页面配置 API Key（用户级别）
- ❌ **避免**：将 API Key 硬编码在代码中
- ⚠️ **注意**：不要将 `.env.local` 提交到 Git

### 2. 多环境管理

**开发环境**：
```bash
# .env.local (本地开发)
DIFY_API_KEY="app-dev-xxxx"
DIFY_API_BASE_URL="https://api.dify.ai/v1"
```

**生产环境**：
- 使用设置页面配置
- 或通过环境变量注入

### 3. 团队协作

**方案 A**：每个开发者使用自己的 API Key
- 在设置页面配置个人 API Key
- 不影响其他开发者

**方案 B**：共享开发环境 API Key
- 在 `.env.local` 配置共享 API Key
- 团队成员本地覆盖

---

## 📚 相关文档

- [Dify 配置指南](./DIFY_CONFIGURATION_GUIDE.md)
- [Dify 快速修复](./DIFY_QUICK_FIX.md)
- [Dify 变量配置](./dify-variable-config.md)
- [GEO Nexus 工作流](./GEO_Nexus.yml)

---

*配置系统文档 - GEO Nexus Platform*
*最后更新: 2026-02-03*
