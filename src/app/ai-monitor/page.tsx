"use client";

import { useState, useEffect } from "react";
import { useQueryStore } from "@/store/useQueryStore";
import { useMonitorStore } from "@/store/useMonitorStore";
import {
  AIModel,
  AI_MODEL_CONFIG,
  DEFAULT_MONITOR_MODELS,
  MonitorTask,
} from "@/types/monitor";
import { QUERY_INTENT_CONFIG } from "@/types/query";
import { AIModelIcon } from "@/components/icons/AIModelIcons";
import { DifyMarkdown } from "@/components/common/DifyMarkdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Play,
  Radar,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Plus,
  Eye,
  BarChart3,
  Activity,
  Zap,
  LineChart,
} from "lucide-react";
import { RankingTrend, MentionTrend } from "@/components/charts/RankingTrend";
import { GeoHealthScore } from "@/components/charts/GeoHealthScore";
import { useMonitorExecution } from "@/hooks/useMonitorExecution";

export default function AIMonitorPage() {
  const { toast } = useToast();
  const { queries, getActiveQueries } = useQueryStore();
  const { tasks, createTask, getRecentTasks, getTasksByStatus } =
    useMonitorStore();
  const {
    state: executionState,
    executeTask,
    executeBatch,
    cancelExecution,
  } = useMonitorExecution();

  const [mounted, setMounted] = useState(false);
  const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false);
  const [selectedQueryIds, setSelectedQueryIds] = useState<string[]>([]);
  const [targetBrand, setTargetBrand] = useState("");
  const [selectedModels, setSelectedModels] = useState<AIModel[]>(
    DEFAULT_MONITOR_MODELS
  );
  const [viewingTask, setViewingTask] = useState<MonitorTask | null>(null);
  const [autoExecute, setAutoExecute] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle task execution
  const handleExecuteTask = async (task: MonitorTask) => {
    try {
      await executeTask(task);
      toast({
        title: "监测完成",
        description: `任务 "${task.query}" 执行完毕`,
      });
    } catch (error) {
      toast({
        title: "监测失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      });
    }
  };

  // Handle batch execution
  const handleBatchExecute = async () => {
    const pendingTasks = getTasksByStatus("pending");
    if (pendingTasks.length === 0) {
      toast({
        title: "没有待处理任务",
        description: "所有任务已执行完毕",
      });
      return;
    }

    toast({
      title: "开始批量执行",
      description: `正在执行 ${pendingTasks.length} 个监测任务...`,
    });

    try {
      await executeBatch(pendingTasks);
      toast({
        title: "批量执行完成",
        description: `已完成 ${pendingTasks.length} 个监测任务`,
      });
    } catch (error) {
      toast({
        title: "批量执行失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      });
    }
  };

  const activeQueries = getActiveQueries();
  const recentTasks = getRecentTasks(20);
  const pendingTasksCount = getTasksByStatus("pending").length;
  const runningTasksCount = getTasksByStatus("running").length;
  const completedTasks = getTasksByStatus("completed");
  const completedResults = completedTasks.flatMap((task) => task.results);
  const mentionedResults = completedResults.filter(
    (result) => result.mentioned
  );
  const mentionRate =
    completedResults.length > 0
      ? Math.round((mentionedResults.length / completedResults.length) * 100)
      : 0;
  const positionedResults = completedResults.filter(
    (result) => result.position !== null
  );
  const averagePosition =
    positionedResults.length > 0
      ? positionedResults.reduce(
          (sum, result) => sum + (result.position ?? 0),
          0
        ) / positionedResults.length
      : null;
  const positiveResults = completedResults.filter(
    (result) => result.sentiment === "positive"
  );
  const sentimentScore =
    completedResults.length > 0
      ? Math.round((positiveResults.length / completedResults.length) * 100)
      : 0;
  const coverageScore =
    DEFAULT_MONITOR_MODELS.length > 0
      ? Math.round(
          (new Set(completedResults.map((result) => result.model)).size /
            DEFAULT_MONITOR_MODELS.length) *
            100
        )
      : 0;
  const positionScore =
    averagePosition === null
      ? 0
      : Math.max(0, Math.round(100 - (averagePosition - 1) * 10));
  const healthData = {
    score: Math.round(
      mentionRate * 0.4 +
        positionScore * 0.3 +
        sentimentScore * 0.2 +
        coverageScore * 0.1
    ),
    breakdown: {
      mentionRate,
      avgPosition: positionScore,
      sentimentScore,
      coverageScore,
    },
  };

  const tasksByDate = completedTasks.reduce<
    Record<string, typeof completedTasks>
  >((groups, task) => {
    const date = task.completedAt
      ? new Date(task.completedAt).toLocaleDateString("zh-CN", {
          month: "numeric",
          day: "numeric",
        })
      : "未知日期";
    (groups[date] ??= []).push(task);
    return groups;
  }, {});
  const trendData = Object.entries(tasksByDate).map(([date, dateTasks]) => {
    const point: {
      date: string;
      [key: string]: string | number | null;
    } = { date };
    for (const model of DEFAULT_MONITOR_MODELS) {
      const positions = dateTasks
        .flatMap((task) => task.results)
        .filter((result) => result.model === model && result.position !== null)
        .map((result) => result.position as number);
      point[model] =
        positions.length > 0
          ? Number(
              (
                positions.reduce((sum, position) => sum + position, 0) /
                positions.length
              ).toFixed(1)
            )
          : null;
    }
    return point;
  });
  const mentionData = Object.entries(tasksByDate).map(([date, dateTasks]) => {
    const results = dateTasks.flatMap((task) => task.results);
    const mentioned = results.filter((result) => result.mentioned).length;
    return {
      date,
      mentionRate:
        results.length > 0 ? Math.round((mentioned / results.length) * 100) : 0,
      totalTests: results.length,
    };
  });

  const modelPerformance = DEFAULT_MONITOR_MODELS.map((model) => {
    const results = completedResults.filter((result) => result.model === model);
    return {
      model,
      mentionRate:
        results.length > 0
          ? results.filter((result) => result.mentioned).length / results.length
          : -1,
    };
  }).filter((item) => item.mentionRate >= 0);
  const bestModel = modelPerformance.sort(
    (a, b) => b.mentionRate - a.mentionRate
  )[0];
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weeklyTaskCount = tasks.filter(
    (task) => new Date(task.createdAt) >= weekStart
  ).length;
  const lowPerformanceQueries = completedTasks.filter((task) => {
    const positions = task.results
      .filter((result) => result.position !== null)
      .map((result) => result.position as number);
    return (
      !task.results.some((result) => result.mentioned) ||
      (positions.length > 0 &&
        positions.reduce((sum, position) => sum + position, 0) /
          positions.length >
          5)
    );
  }).length;

  // Stats
  const stats = {
    totalTasks: tasks.length,
    pendingTasks: pendingTasksCount,
    runningTasks: runningTasksCount,
    completedToday: tasks.filter((t) => {
      if (!t.completedAt) return false;
      const today = new Date().toDateString();
      return new Date(t.completedAt).toDateString() === today;
    }).length,
    activeQueries: activeQueries.length,
    avgMentionRate: mentionRate,
  };

  const toggleModel = (model: AIModel) => {
    setSelectedModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  const toggleQuerySelection = (queryId: string) => {
    setSelectedQueryIds((prev) =>
      prev.includes(queryId)
        ? prev.filter((id) => id !== queryId)
        : [...prev, queryId]
    );
  };

  const handleCreateTask = async () => {
    if (selectedQueryIds.length === 0) {
      toast({ title: "请选择要监测的问题", variant: "destructive" });
      return;
    }
    if (!targetBrand.trim()) {
      toast({ title: "请输入目标品牌", variant: "destructive" });
      return;
    }
    if (selectedModels.length === 0) {
      toast({ title: "请选择至少一个 AI 模型", variant: "destructive" });
      return;
    }

    const query = queries.find((q) => q.id === selectedQueryIds[0]);
    const taskId = await createTask(
      {
        queryIds: selectedQueryIds,
        targetBrand: targetBrand.trim(),
        models: selectedModels,
      },
      query?.question || ""
    );

    if (!taskId) {
      toast({ title: "创建任务失败", variant: "destructive" });
      return;
    }

    setIsNewTaskDialogOpen(false);

    // Auto execute if enabled
    if (autoExecute) {
      toast({ title: "监测任务已创建", description: "正在自动执行..." });
      const createdTask = useMonitorStore.getState().getTaskById(taskId) || {
        id: taskId,
        queryId: selectedQueryIds[0],
        query: query?.question || "",
        targetBrand: targetBrand.trim(),
        models: selectedModels,
        results: [],
        status: "pending" as const,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      // Small delay to allow state update
      setTimeout(() => {
        handleExecuteTask(createdTask);
      }, 100);
    } else {
      toast({ title: "监测任务已创建", description: "可在任务列表中手动执行" });
    }
    setSelectedQueryIds([]);
    setTargetBrand("");
    setSelectedModels(DEFAULT_MONITOR_MODELS);
  };

  const getStatusIcon = (status: MonitorTask["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-slate-400" />;
      case "running":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusLabel = (status: MonitorTask["status"]) => {
    switch (status) {
      case "pending":
        return "等待中";
      case "running":
        return "执行中";
      case "completed":
        return "已完成";
      case "failed":
        return "失败";
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            AI 搜索排名监测
          </h1>
          <p className="mt-1 text-slate-500">
            监测品牌在各大 AI 搜索引擎中的排名表现
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild className="gap-2">
            <a href="/report">
              <BarChart3 className="h-4 w-4" />
              查看报告
            </a>
          </Button>
          {/* Batch Execute Button */}
          {stats.pendingTasks > 0 && !executionState.isRunning && (
            <Button
              variant="outline"
              onClick={handleBatchExecute}
              className="gap-2"
            >
              <Play className="h-4 w-4" />
              执行全部 ({stats.pendingTasks})
            </Button>
          )}
          {executionState.batchMode && executionState.isRunning && (
            <Button
              variant="destructive"
              onClick={cancelExecution}
              className="gap-2"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              取消 ({executionState.batchCompleted}/{executionState.batchTotal})
            </Button>
          )}
          <Button
            onClick={() => setIsNewTaskDialogOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            新建监测
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">监测总数</p>
                <p className="text-2xl font-bold">{stats.totalTasks}</p>
              </div>
              <Radar className="h-8 w-8 text-slate-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">今日完成</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.completedToday}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">活跃问题</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.activeQueries}
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">平均提及率</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.avgMentionRate}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            数据概览
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2">
            <Clock className="h-4 w-4" />
            监测任务
          </TabsTrigger>
          <TabsTrigger value="trends" className="gap-2">
            <LineChart className="h-4 w-4" />
            趋势分析
          </TabsTrigger>
          <TabsTrigger value="models" className="gap-2">
            <Zap className="h-4 w-4" />
            模型状态
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Health Score */}
            <GeoHealthScore
              score={healthData.score}
              breakdown={healthData.breakdown}
            />

            {/* Quick Stats */}
            <Card className="bg-white border-slate-200 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">监测快报</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">本周监测</p>
                    <p className="text-2xl font-bold">{weeklyTaskCount}</p>
                    <p className="text-xs text-slate-500 mt-1">最近 7 天创建</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">平均排名</p>
                    <p className="text-2xl font-bold">
                      {averagePosition === null
                        ? "--"
                        : `#${averagePosition.toFixed(1)}`}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      仅统计有明确排名的结果
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">最佳表现模型</p>
                    <div className="flex items-center gap-2">
                      {bestModel && (
                        <AIModelIcon
                          model={bestModel.model}
                          className="h-6 w-6 text-indigo-600"
                        />
                      )}
                      <p className="text-2xl font-bold">
                        {bestModel
                          ? AI_MODEL_CONFIG[bestModel.model].name
                          : "--"}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {bestModel
                        ? `提及率 ${Math.round(bestModel.mentionRate * 100)}%`
                        : "暂无完成数据"}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500 mb-1">待优化问题</p>
                    <p className="text-2xl font-bold text-amber-600">
                      {lowPerformanceQueries}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      未提及或平均排名低于第 5 位
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Mini Trend Chart */}
          <MentionTrend data={mentionData} title="近7天提及率走势" />
        </TabsContent>

        {/* Tasks Tab */}
        <TabsContent value="tasks" className="space-y-4">
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">最近监测任务</CardTitle>
              <CardDescription>查看和管理监测任务执行状态</CardDescription>
            </CardHeader>
            <CardContent>
              {recentTasks.length > 0 ? (
                <div className="space-y-3">
                  {recentTasks.map((task) => {
                    const query = queries.find((q) => q.id === task.queryId);
                    const intentConfig = query
                      ? QUERY_INTENT_CONFIG[query.intent]
                      : null;

                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusIcon(task.status)}
                              <span className="text-sm font-medium">
                                {getStatusLabel(task.status)}
                              </span>
                              {intentConfig && (
                                <Badge className={intentConfig.color}>
                                  {intentConfig.label}
                                </Badge>
                              )}
                            </div>
                            <p className="font-medium text-slate-900 mb-1">
                              {task.query || query?.question}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-slate-500">
                              <span>目标品牌：{task.targetBrand}</span>
                              <span>
                                模型：
                                {task.models
                                  .map((m) => AI_MODEL_CONFIG[m].name)
                                  .join("、")}
                              </span>
                            </div>
                            {task.results.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {task.results.map((result, i) => (
                                  <Badge
                                    key={i}
                                    variant="outline"
                                    className={
                                      result.mentioned
                                        ? "border-green-300 text-green-700"
                                        : "border-slate-300"
                                    }
                                  >
                                    <AIModelIcon
                                      model={result.model}
                                      className="h-3.5 w-3.5 inline mr-1"
                                    />
                                    {AI_MODEL_CONFIG[result.model].name}
                                    {result.position !== null &&
                                      ` #${result.position}`}
                                    {result.mentioned ? " ✓" : " ✗"}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {/* Execution Progress */}
                            {executionState.isRunning &&
                              executionState.currentTaskId === task.id && (
                                <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                                  <div className="flex items-center gap-2 text-sm text-blue-700">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>
                                      正在查询{" "}
                                      {executionState.currentModel &&
                                        AI_MODEL_CONFIG[
                                          executionState.currentModel
                                        ].name}
                                      ...
                                    </span>
                                    <span className="ml-auto">
                                      {executionState.progress}%
                                    </span>
                                  </div>
                                  <div className="mt-1 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-blue-500 transition-all duration-300"
                                      style={{
                                        width: `${executionState.progress}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              )}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs text-slate-400">
                              {new Date(task.createdAt).toLocaleString("zh-CN")}
                            </span>
                            <div className="flex items-center gap-1">
                              {/* Run Button for Pending Tasks */}
                              {task.status === "pending" &&
                                !executionState.isRunning && (
                                  <Button
                                    variant="default"
                                    size="sm"
                                    className="gap-1"
                                    onClick={() => handleExecuteTask(task)}
                                  >
                                    <Play className="h-3 w-3" />
                                    执行
                                  </Button>
                                )}
                              {/* Cancel Button for Running Tasks */}
                              {executionState.isRunning &&
                                executionState.currentTaskId === task.id && (
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={cancelExecution}
                                  >
                                    取消
                                  </Button>
                                )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewingTask(task)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Radar className="h-12 w-12 text-slate-200 mb-4" />
                  <p className="text-slate-500 mb-4">暂无监测任务</p>
                  <Button
                    onClick={() => setIsNewTaskDialogOpen(true)}
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    创建首个监测
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <RankingTrend
              data={trendData}
              models={DEFAULT_MONITOR_MODELS}
              title="各模型排名趋势"
            />
            <MentionTrend data={mentionData} title="品牌提及率趋势" />
          </div>

          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">趋势洞察</CardTitle>
            </CardHeader>
            <CardContent>
              {completedResults.length > 0 ? (
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800">当前数据概览</p>
                    <p className="text-sm text-blue-700">
                      已分析 {completedResults.length}{" "}
                      条真实监测结果，整体提及率 {mentionRate}%。
                      {bestModel
                        ? ` 当前提及率最高的平台是 ${AI_MODEL_CONFIG[bestModel.model].name}。`
                        : ""}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  暂无完成的监测数据，执行任务后生成真实趋势洞察。
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Models Tab */}
        <TabsContent value="models" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(AI_MODEL_CONFIG).map(([model, config]) => (
              <Card key={model} className="bg-white border-slate-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AIModelIcon model={model as AIModel} className="h-5 w-5" />
                    {config.name}
                  </CardTitle>
                  <CardDescription>{config.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">监测次数</span>
                      <span className="font-medium">
                        {tasks.reduce(
                          (count, t) =>
                            count +
                            t.results.filter((r) => r.model === model).length,
                          0
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">提及率</span>
                      <span className="font-medium">
                        {(() => {
                          const modelResults = tasks.flatMap((t) =>
                            t.results.filter((r) => r.model === model)
                          );
                          if (modelResults.length === 0) return "N/A";
                          const mentionedCount = modelResults.filter(
                            (r) => r.mentioned
                          ).length;
                          return `${Math.round((mentionedCount / modelResults.length) * 100)}%`;
                        })()}
                      </span>
                    </div>
                    <Badge
                      className={`${config.color} w-full justify-center mt-2`}
                    >
                      {DEFAULT_MONITOR_MODELS.includes(model as AIModel)
                        ? "默认启用"
                        : "可选"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">
                    Dify 工作流配置提示
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    AI 搜索排名监测需要配置专门的 Dify Workflow 来调用各个大模型
                    API。 请在 Dify 中创建「AI
                    搜索监测」工作流，支持多模型并发查询。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Task Dialog */}
      <Dialog open={isNewTaskDialogOpen} onOpenChange={setIsNewTaskDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="space-y-2 px-6 pt-6 pb-4 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-xl font-bold">
              新建监测任务
            </DialogTitle>
            <p className="text-sm text-slate-500">
              配置 AI 搜索排名监测任务，支持多模型并发查询
            </p>
          </DialogHeader>

          <div className="space-y-5 px-6 py-4 overflow-y-auto flex-1">
            {/* Target Brand */}
            <div className="space-y-2">
              <Label
                htmlFor="targetBrand"
                className="text-sm font-semibold text-slate-700"
              >
                目标品牌 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="targetBrand"
                value={targetBrand}
                onChange={(e) => setTargetBrand(e.target.value)}
                placeholder="输入要监测的品牌名称..."
                className="h-10"
              />
            </div>

            <Separator />

            {/* Query Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-slate-700">
                选择监测问题 <span className="text-red-500">*</span>
              </Label>
              {activeQueries.length > 0 ? (
                <div className="max-h-[200px] overflow-y-auto space-y-2 border rounded-lg p-3 bg-slate-50">
                  {activeQueries.map((query) => {
                    const isSelected = selectedQueryIds.includes(query.id);
                    const intentConfig = QUERY_INTENT_CONFIG[query.intent];
                    return (
                      <label
                        key={query.id}
                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? "bg-white border-2 border-blue-300 shadow-sm"
                            : "bg-white border-2 border-transparent hover:border-slate-200 hover:shadow-sm"
                        }`}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) =>
                            checked !== "indeterminate" &&
                            toggleQuerySelection(query.id)
                          }
                          className="flex-shrink-0"
                        />
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <Badge
                            className={`${intentConfig.color} text-xs flex-shrink-0`}
                          >
                            {intentConfig.label}
                          </Badge>
                          <span className="text-sm text-slate-900 truncate">
                            {query.question}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 text-center text-slate-500 border rounded-lg bg-white">
                  暂无活跃问题，请先在问题库中添加
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">已选择问题</span>
                <span className="font-semibold text-blue-600">
                  {selectedQueryIds.length} 个
                </span>
              </div>
            </div>

            <Separator />

            {/* Model Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-slate-700">
                选择 AI 模型 <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(AI_MODEL_CONFIG).map(([model, config]) => {
                  const isSelected = selectedModels.includes(model as AIModel);
                  return (
                    <button
                      key={model}
                      type="button"
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-150 text-left ${
                        isSelected
                          ? "border-blue-500 bg-blue-50 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                      }`}
                      onClick={() => toggleModel(model as AIModel)}
                    >
                      <div className="flex items-center gap-2">
                        <AIModelIcon
                          model={model as AIModel}
                          className={`h-5 w-5 ${isSelected ? "text-blue-600" : "text-slate-600"}`}
                        />
                        <span
                          className={`font-medium text-sm ${isSelected ? "text-blue-900" : "text-slate-900"}`}
                        >
                          {config.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">已选择模型</span>
                <span className="font-semibold text-blue-600">
                  {selectedModels.length} /{" "}
                  {Object.keys(AI_MODEL_CONFIG).length} 个
                </span>
              </div>
            </div>

            <Separator />

            {/* Auto Execute Option */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200">
              <Checkbox
                id="autoExecute"
                checked={autoExecute}
                onCheckedChange={(checked) => setAutoExecute(checked === true)}
              />
              <Label
                htmlFor="autoExecute"
                className="text-sm cursor-pointer font-medium text-blue-900"
              >
                创建后自动执行监测
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2 px-6 py-4 border-t border-slate-200 flex-shrink-0">
            <Button
              variant="outline"
              onClick={() => setIsNewTaskDialogOpen(false)}
              className="flex-1 sm:flex-initial"
            >
              取消
            </Button>
            <Button
              onClick={handleCreateTask}
              className="gap-2 flex-1 sm:flex-initial"
            >
              <Play className="h-4 w-4" />
              创建任务
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Detail Dialog */}
      <Dialog open={!!viewingTask} onOpenChange={() => setViewingTask(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-xl font-bold">监测详情</DialogTitle>
          </DialogHeader>
          {viewingTask && (
            <div className="space-y-4 px-6 py-4 overflow-y-auto flex-1">
              {/* Task Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-500 text-xs">监测问题</Label>
                  <p className="font-medium">{viewingTask.query}</p>
                </div>
                <div>
                  <Label className="text-slate-500 text-xs">目标品牌</Label>
                  <p className="font-medium">{viewingTask.targetBrand}</p>
                </div>
              </div>

              {/* Summary Stats */}
              {viewingTask.results.length > 0 && (
                <div className="grid grid-cols-4 gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-slate-900">
                      {viewingTask.results.filter((r) => r.mentioned).length}/
                      {viewingTask.results.length}
                    </div>
                    <div className="text-xs text-slate-500">提及率</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-slate-900">
                      {viewingTask.results.filter((r) => r.position !== null)
                        .length > 0
                        ? `#${Math.round(
                            viewingTask.results
                              .filter((r) => r.position !== null)
                              .reduce((sum, r) => sum + (r.position || 0), 0) /
                              viewingTask.results.filter(
                                (r) => r.position !== null
                              ).length
                          )}`
                        : "--"}
                    </div>
                    <div className="text-xs text-slate-500">平均排名</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {
                        viewingTask.results.filter(
                          (r) => r.sentiment === "positive"
                        ).length
                      }
                    </div>
                    <div className="text-xs text-slate-500">正面评价</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {
                        viewingTask.results.filter(
                          (r) => r.sentiment === "negative"
                        ).length
                      }
                    </div>
                    <div className="text-xs text-slate-500">负面评价</div>
                  </div>
                </div>
              )}

              <Separator />

              {/* Results by Model */}
              <div>
                <Label className="text-slate-500 mb-2 block">
                  各模型详细结果
                </Label>
                {viewingTask.results.length > 0 ? (
                  <div className="space-y-3">
                    {viewingTask.results.map((result, i) => {
                      const modelConfig = AI_MODEL_CONFIG[result.model];
                      return (
                        <Card key={i} className="bg-slate-50 overflow-hidden">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <AIModelIcon
                                  model={result.model}
                                  className="h-5 w-5"
                                />
                                <span className="font-medium">
                                  {modelConfig.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {result.mentioned ? (
                                  <Badge className="bg-green-100 text-green-700">
                                    已提及
                                  </Badge>
                                ) : (
                                  <Badge variant="outline">未提及</Badge>
                                )}
                                {result.position !== null && (
                                  <Badge variant="secondary">
                                    排名 #{result.position}
                                  </Badge>
                                )}
                                {result.sentiment && (
                                  <Badge
                                    variant="outline"
                                    className={
                                      result.sentiment === "positive"
                                        ? "border-green-300 text-green-700"
                                        : result.sentiment === "negative"
                                          ? "border-red-300 text-red-700"
                                          : "border-slate-300"
                                    }
                                  >
                                    {result.sentiment === "positive"
                                      ? "正面"
                                      : result.sentiment === "negative"
                                        ? "负面"
                                        : "中性"}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Context Snippet */}
                            {result.context && (
                              <div className="mt-2 p-2 bg-white rounded border text-sm">
                                <Label className="text-xs text-slate-400 block mb-1">
                                  相关片段
                                </Label>
                                <p className="text-slate-600">
                                  {result.context}
                                </p>
                              </div>
                            )}

                            {/* Full Response (Collapsible) */}
                            {result.fullResponse && (
                              <details className="mt-2">
                                <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-700">
                                  查看完整 AI 回复
                                </summary>
                                <div className="mt-2 p-3 bg-white rounded border text-sm max-h-[200px] overflow-y-auto">
                                  <DifyMarkdown content={result.fullResponse} />
                                </div>
                              </details>
                            )}

                            {/* Timestamp */}
                            {result.timestamp && (
                              <div className="mt-2 text-xs text-slate-400">
                                执行时间：
                                {new Date(result.timestamp).toLocaleString(
                                  "zh-CN"
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-slate-500 text-center py-4">
                    暂无结果数据
                  </p>
                )}
              </div>
            </div>
          )}
          {!viewingTask && <div className="flex-1" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
