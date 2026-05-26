import type {
  SearchQuery,
  SearchQueryFormData,
  QueryIntent,
  QueryPriority,
  QueryStatus,
} from "@/types/query";

type QueryTags = {
  priority?: QueryPriority;
  status?: QueryStatus;
  productIds?: string[];
  competitorIds?: string[];
  expectedBrands?: string[];
  keywords?: string[];
  notes?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function queryFromDb(row: any): SearchQuery {
  const tags = (row.tags as QueryTags) ?? {};
  return {
    id: row.id,
    question: row.question,
    intent: row.intent as QueryIntent,
    priority: tags.priority ?? "medium",
    status: tags.status ?? (row.isActive ? "active" : "paused"),
    productIds: tags.productIds ?? [],
    competitorIds: tags.competitorIds ?? [],
    expectedBrands: tags.expectedBrands ?? [],
    keywords: tags.keywords ?? [],
    notes: tags.notes ?? "",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function queryToDb(data: Partial<SearchQueryFormData>) {
  const status = data.status ?? "active";
  const tags: QueryTags = {
    priority: data.priority,
    status: data.status,
    productIds: data.productIds,
    competitorIds: data.competitorIds,
    expectedBrands: data.expectedBrands,
    keywords: data.keywords,
    notes: data.notes,
  };

  return {
    question: data.question,
    intent: data.intent,
    category: data.intent,
    tags,
    isActive: status === "active",
  };
}
