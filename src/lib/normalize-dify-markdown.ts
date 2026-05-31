/**
 * 规范化 Dify 工作流返回的 Markdown 文本。
 * LLM 常将整段报告包在 ```markdown ... ``` 中，导致前端按代码块渲染。
 */
export function normalizeDifyMarkdown(content: string): string {
  let text = content.trim();
  if (!text) return "";

  // 完整外层 markdown 代码块
  const wrapped = text.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n?```\s*$/i);
  if (wrapped) {
    return wrapped[1].trim();
  }

  // 流式输出：仅有起始 fence、尚未闭合
  if (/^```(?:markdown|md)\s*\n/i.test(text)) {
    text = text.replace(/^```(?:markdown|md)\s*\n/i, "");
    text = text.replace(/\n?```\s*$/i, "");
  }

  return text.trim();
}
