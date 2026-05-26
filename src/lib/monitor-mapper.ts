import type { MonitorTask, AIModel, RankingResult } from "@/types/monitor";

type MonitorResultsPayload = {
  query?: string;
  queryId?: string;
  rankings?: RankingResult[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function monitorFromDb(row: any): MonitorTask {
  const queryIds = (row.queryIds as string[]) ?? [];
  let results: RankingResult[] = [];
  let query = "";
  let queryId = queryIds[0] ?? "";

  const payload = row.results as MonitorResultsPayload | RankingResult[] | null;

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const structured = payload as MonitorResultsPayload;
    query = structured.query ?? "";
    queryId = structured.queryId ?? queryId;
    results = structured.rankings ?? [];
  } else if (Array.isArray(payload)) {
    results = payload as RankingResult[];
  }

  return {
    id: row.id,
    queryId,
    query,
    targetBrand: row.targetBrand,
    models: (row.models as AIModel[]) ?? [],
    results,
    status: row.status,
    createdAt: row.createdAt,
    completedAt: row.executedAt ?? null,
  };
}

export function monitorResultsPayload(
  task: Partial<MonitorTask>
): MonitorResultsPayload {
  return {
    query: task.query,
    queryId: task.queryId,
    rankings: task.results ?? [],
  };
}

export function monitorToDb(
  data: Partial<MonitorTask> & { queryIds?: string[] }
) {
  return {
    productId: null,
    queryIds: data.queryIds ?? (data.queryId ? [data.queryId] : []),
    targetBrand: data.targetBrand ?? "",
    models: data.models ?? [],
    status: data.status ?? "pending",
    results: monitorResultsPayload(data),
    executedAt: data.completedAt ? new Date(data.completedAt) : null,
  };
}
