/**
 * AI 搜索排名监测类型定义
 */

// 支持的 AI 模型/搜索引擎
export type AIModel =
  | "qwen" // 通义千问
  | "deepseek" // DeepSeek
  | "doubao" // 豆包
  | "kimi"; // Kimi (月之暗面)

// 排名结果
export interface RankingResult {
  model: AIModel;
  position: number | null; // 排名位置，null 表示未出现
  positionBasis?: "explicit_order" | "list_order" | "platform_rank" | "unknown";
  mentioned: boolean; // 是否被提及
  sentiment: "positive" | "neutral" | "negative" | null; // 情感倾向
  sentimentScore?: number | null;
  sentimentEvidence?: string[];
  context: string; // AI 回复中的相关上下文
  citations: string[]; // 引用来源
  fullResponse: string; // 完整回复
  timestamp: string;
  sourceType?: "official_model_api" | "first_party_product_rpa";
  collectionMode?: "api" | "rpa";
  confidence?: number | null;
  parseStatus?: "success" | "partial" | "failed";
  warnings?: string[];
  requestId?: string;
  workflowVersion?: string;
  promptVersion?: string;
}

// 单次监测任务
export interface MonitorTask {
  id: string;
  queryId: string; // 关联的问题 ID
  query: string; // 问题内容快照
  targetBrand: string; // 目标品牌
  models: AIModel[]; // 测试的模型列表
  results: RankingResult[]; // 各模型的结果
  status: "pending" | "running" | "completed" | "failed";
  createdAt: string;
  completedAt: string | null;
}

// 监测历史记录（用于趋势分析）
export interface MonitorHistory {
  queryId: string;
  brandName: string;
  records: Array<{
    date: string;
    model: AIModel;
    position: number | null;
    mentioned: boolean;
  }>;
}

// 监测任务表单
export type MonitorTaskFormData = {
  queryIds: string[]; // 要监测的问题 ID 列表
  targetBrand: string; // 目标品牌
  models: AIModel[]; // 要测试的模型
};

// AI 模型配置
export const AI_MODEL_CONFIG: Record<
  AIModel,
  {
    name: string;
    icon: string;
    color: string;
    description: string;
  }
> = {
  qwen: {
    name: "通义千问",
    icon: "💬",
    color: "bg-blue-100 text-blue-700",
    description: "阿里巴巴通义千问",
  },
  deepseek: {
    name: "DeepSeek",
    icon: "🧠",
    color: "bg-sky-100 text-sky-700",
    description: "DeepSeek",
  },
  doubao: {
    name: "豆包",
    icon: "🫛",
    color: "bg-cyan-100 text-cyan-700",
    description: "字节跳动豆包",
  },
  kimi: {
    name: "Kimi",
    icon: "🌙",
    color: "bg-indigo-100 text-indigo-700",
    description: "月之暗面 Kimi",
  },
};

// 默认监测模型
export const DEFAULT_MONITOR_MODELS: AIModel[] = [
  "qwen",
  "deepseek",
  "doubao",
  "kimi",
];
