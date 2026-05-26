/**
 * Dify Workflow 响应解析（与 GEO_Nexus.yml 工作流对齐）
 */

export function extractWorkflowText(
  outputs: Record<string, unknown> | undefined | null
): string {
  if (!outputs || typeof outputs !== "object") {
    return "";
  }

  const candidates = ["text", "answer", "result", "output", "content"];
  for (const key of candidates) {
    const value = outputs[key];
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  for (const value of Object.values(outputs)) {
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return "";
}

export function buildWorkflowInputs(
  taskType: string,
  inputs: Record<string, string> = {},
  query?: string
): Record<string, string> {
  const merged: Record<string, string> = {
    ...inputs,
    task_type: taskType,
  };

  const queryText = query ?? inputs.query ?? "";
  if (queryText) {
    merged.query = queryText;
  }

  return merged;
}
