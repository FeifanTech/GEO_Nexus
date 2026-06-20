/**
 * AI 搜索监测执行 Hook
 * 负责调用 Dify API 执行监测任务并解析结果
 */

import { useState, useCallback } from "react";
import { useMonitorStore } from "@/store/useMonitorStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { sendDifyRequest } from "@/lib/dify-client";
import { parseMonitorResponse } from "@/lib/monitor-parser";
import { parseStructuredMonitorOutput } from "@/lib/monitor-result-schema";
import { MonitorTask, AIModel, AI_MODEL_CONFIG } from "@/types/monitor";

interface ExecutionState {
  isRunning: boolean;
  currentTaskId: string | null;
  currentModel: AIModel | null;
  progress: number; // 0-100
  error: string | null;
  // Batch execution state
  batchMode: boolean;
  batchTotal: number;
  batchCompleted: number;
}

interface UseMonitorExecutionReturn {
  state: ExecutionState;
  executeTask: (task: MonitorTask) => Promise<void>;
  executeBatch: (tasks: MonitorTask[]) => Promise<void>;
  cancelExecution: () => void;
}

export function useMonitorExecution(): UseMonitorExecutionReturn {
  const { updateTaskStatus, addTaskResult, completeTask } = useMonitorStore();

  const [state, setState] = useState<ExecutionState>({
    isRunning: false,
    currentTaskId: null,
    currentModel: null,
    progress: 0,
    error: null,
    batchMode: false,
    batchTotal: 0,
    batchCompleted: 0,
  });

  const [abortController, setAbortController] =
    useState<AbortController | null>(null);

  const executeTask = useCallback(
    async (task: MonitorTask) => {
      if (state.isRunning) {
        console.warn("Already running a task");
        return;
      }

      if (!useSettingsStore.getState().settings.difyApiKey) {
        setState((prev) => ({
          ...prev,
          error: "请先在系统设置中配置 Dify API Key",
          isRunning: false,
        }));
        return;
      }

      const controller = new AbortController();
      setAbortController(controller);

      setState({
        isRunning: true,
        currentTaskId: task.id,
        currentModel: null,
        progress: 0,
        error: null,
        batchMode: false,
        batchTotal: 0,
        batchCompleted: 0,
      });

      // 更新任务状态为执行中
      await updateTaskStatus(task.id, "running");

      const totalModels = task.models.length;
      let completedModels = 0;

      try {
        // 逐个模型执行监测
        for (const model of task.models) {
          if (controller.signal.aborted) {
            throw new Error("执行已取消");
          }

          setState((prev) => ({
            ...prev,
            currentModel: model,
            progress: Math.round((completedModels / totalModels) * 100),
          }));

          const modelConfig = AI_MODEL_CONFIG[model];
          let fullResponse = "";
          let workflowOutputs: Record<string, unknown> | undefined;

          try {
            await sendDifyRequest(
              {
                task_type: "monitor_search",
                query: task.query,
                inputs: {
                  search_query: task.query,
                  target_brand: task.targetBrand,
                  platform: model,
                  platform_name: modelConfig.name,
                  collection_mode: "api",
                },
                signal: controller.signal,
              },
              {
                onMessage: (chunk) => {
                  fullResponse += chunk;
                },
                onComplete: (_content, _workflowId, outputs) => {
                  workflowOutputs = outputs;
                },
              }
            );
            const structured = parseStructuredMonitorOutput(
              workflowOutputs,
              model
            );
            if (structured) {
              await addTaskResult(task.id, structured.result);
            } else {
              const parsed = parseMonitorResponse(
                fullResponse,
                task.targetBrand
              );
              await addTaskResult(task.id, {
                model,
                position: parsed.position,
                positionBasis:
                  parsed.position === null ? "unknown" : "explicit_order",
                mentioned: parsed.mentioned,
                sentiment: parsed.sentiment,
                context: parsed.context,
                citations: [],
                fullResponse,
                timestamp: new Date().toISOString(),
                sourceType: "official_model_api",
                collectionMode: "api",
                parseStatus: "partial",
                warnings: ["Dify 工作流尚未返回 schema v1 result_json"],
              });
            }
          } catch (modelError) {
            console.error(`Model ${model} execution error:`, modelError);
            if (controller.signal.aborted) {
              throw modelError;
            }
            await addTaskResult(task.id, {
              model,
              position: null,
              mentioned: false,
              sentiment: null,
              context: `执行失败: ${
                modelError instanceof Error ? modelError.message : "未知错误"
              }`,
              citations: [],
              fullResponse: "",
              timestamp: new Date().toISOString(),
            });
          }

          completedModels++;

          // 短暂延迟，避免请求过快
          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        // 所有模型执行完成
        await completeTask(task.id);

        // Only reset if not in batch mode
        if (!state.batchMode) {
          setState({
            isRunning: false,
            currentTaskId: null,
            currentModel: null,
            progress: 100,
            error: null,
            batchMode: false,
            batchTotal: 0,
            batchCompleted: 0,
          });
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "未知错误";

        // Only reset if not in batch mode
        if (!state.batchMode) {
          setState({
            isRunning: false,
            currentTaskId: null,
            currentModel: null,
            progress: 0,
            error: errorMessage,
            batchMode: false,
            batchTotal: 0,
            batchCompleted: 0,
          });
        }

        await updateTaskStatus(task.id, "failed");
      }
    },
    [
      state.isRunning,
      state.batchMode,
      updateTaskStatus,
      addTaskResult,
      completeTask,
    ]
  );

  // Execute multiple tasks in batch
  const executeBatch = useCallback(
    async (tasks: MonitorTask[]) => {
      if (state.isRunning || tasks.length === 0) {
        return;
      }

      const controller = new AbortController();
      setAbortController(controller);

      setState({
        isRunning: true,
        currentTaskId: null,
        currentModel: null,
        progress: 0,
        error: null,
        batchMode: true,
        batchTotal: tasks.length,
        batchCompleted: 0,
      });

      let completedCount = 0;

      for (const task of tasks) {
        if (controller.signal.aborted) {
          break;
        }

        setState((prev) => ({
          ...prev,
          currentTaskId: task.id,
          batchCompleted: completedCount,
        }));

        // Update task status
        await updateTaskStatus(task.id, "running");

        const totalModels = task.models.length;
        let modelIndex = 0;

        try {
          for (const model of task.models) {
            if (controller.signal.aborted) {
              throw new Error("执行已取消");
            }

            setState((prev) => ({
              ...prev,
              currentModel: model,
              progress: Math.round((modelIndex / totalModels) * 100),
            }));

            const modelConfig = AI_MODEL_CONFIG[model];
            let fullResponse = "";
            let workflowOutputs: Record<string, unknown> | undefined;

            try {
              await sendDifyRequest(
                {
                  task_type: "monitor_search",
                  query: task.query,
                  inputs: {
                    search_query: task.query,
                    target_brand: task.targetBrand,
                    platform: model,
                    platform_name: modelConfig.name,
                    collection_mode: "api",
                  },
                  signal: controller.signal,
                },
                {
                  onMessage: (chunk) => {
                    fullResponse += chunk;
                  },
                  onComplete: (_content, _workflowId, outputs) => {
                    workflowOutputs = outputs;
                  },
                }
              );
              const structured = parseStructuredMonitorOutput(
                workflowOutputs,
                model
              );
              if (structured) {
                await addTaskResult(task.id, structured.result);
              } else {
                const parsed = parseMonitorResponse(
                  fullResponse,
                  task.targetBrand
                );
                await addTaskResult(task.id, {
                  model,
                  position: parsed.position,
                  positionBasis:
                    parsed.position === null ? "unknown" : "explicit_order",
                  mentioned: parsed.mentioned,
                  sentiment: parsed.sentiment,
                  context: parsed.context,
                  citations: [],
                  fullResponse,
                  timestamp: new Date().toISOString(),
                  sourceType: "official_model_api",
                  collectionMode: "api",
                  parseStatus: "partial",
                  warnings: ["Dify 工作流尚未返回 schema v1 result_json"],
                });
              }
            } catch (modelError) {
              console.error(`Batch model ${model} error:`, modelError);
              if (controller.signal.aborted) {
                throw modelError;
              }
              await addTaskResult(task.id, {
                model,
                position: null,
                mentioned: false,
                sentiment: null,
                context: `执行失败: ${
                  modelError instanceof Error ? modelError.message : "未知错误"
                }`,
                citations: [],
                fullResponse: "",
                timestamp: new Date().toISOString(),
              });
            }

            modelIndex++;
            await new Promise((resolve) => setTimeout(resolve, 300));
          }

          await completeTask(task.id);
        } catch {
          await updateTaskStatus(task.id, "failed");
        }

        completedCount++;
      }

      // All tasks completed
      setState({
        isRunning: false,
        currentTaskId: null,
        currentModel: null,
        progress: 100,
        error: null,
        batchMode: false,
        batchTotal: tasks.length,
        batchCompleted: completedCount,
      });
    },
    [state.isRunning, updateTaskStatus, addTaskResult, completeTask]
  );

  const cancelExecution = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }

    if (state.currentTaskId) {
      updateTaskStatus(state.currentTaskId, "failed");
    }

    setState({
      isRunning: false,
      currentTaskId: null,
      currentModel: null,
      progress: 0,
      error: "用户取消执行",
      batchMode: false,
      batchTotal: 0,
      batchCompleted: 0,
    });
  }, [abortController, state.currentTaskId, updateTaskStatus]);

  return {
    state,
    executeTask,
    executeBatch,
    cancelExecution,
  };
}
