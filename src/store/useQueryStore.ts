import { create } from "zustand";
import {
  SearchQuery,
  SearchQueryFormData,
  QueryIntent,
  QueryStatus,
} from "@/types/query";
import { api } from "@/lib/api-client";
import { queryFromDb, queryToDb } from "@/lib/query-mapper";

interface QueryState {
  queries: SearchQuery[];
  loading: boolean;
  error: string | null;

  fetchQueries: () => Promise<void>;
  addQuery: (data: SearchQueryFormData) => Promise<string | null>;
  updateQuery: (
    id: string,
    data: Partial<SearchQueryFormData>
  ) => Promise<void>;
  deleteQuery: (id: string) => Promise<void>;
  bulkUpdateStatus: (ids: string[], status: QueryStatus) => Promise<void>;
  getQueryById: (id: string) => SearchQuery | undefined;
  getQueriesByIntent: (intent: QueryIntent) => SearchQuery[];
  getActiveQueries: () => SearchQuery[];
  getQueriesByProduct: (productId: string) => SearchQuery[];
}

export const useQueryStore = create<QueryState>((set, get) => ({
  queries: [],
  loading: false,
  error: null,

  fetchQueries: async () => {
    const shouldShowLoading = get().queries.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/queries");
      set({ queries: rows.map(queryFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  addQuery: async (data) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>("/api/queries", queryToDb(data));
      const query = queryFromDb(row);
      set((state) => ({ queries: [...state.queries, query] }));
      return query.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  updateQuery: async (id, data) => {
    const previous = get().queries;
    const existing = get().queries.find((q) => q.id === id);
    if (!existing) return;

    const merged = { ...existing, ...data };
    set((state) => ({
      queries: state.queries.map((q) =>
        q.id === id ? { ...q, ...data, updatedAt: new Date().toISOString() } : q
      ),
    }));

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/queries/${id}`, queryToDb(merged));
      const updated = queryFromDb(row);
      set((state) => ({
        queries: state.queries.map((q) => (q.id === id ? updated : q)),
      }));
    } catch (error) {
      set({
        queries: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  deleteQuery: async (id) => {
    const previous = get().queries;
    set((state) => ({
      queries: state.queries.filter((q) => q.id !== id),
    }));

    try {
      await api.delete(`/api/queries/${id}`);
    } catch (error) {
      set({
        queries: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  bulkUpdateStatus: async (ids, status) => {
    await Promise.all(ids.map((id) => get().updateQuery(id, { status })));
  },

  getQueryById: (id) => get().queries.find((q) => q.id === id),

  getQueriesByIntent: (intent) =>
    get().queries.filter((q) => q.intent === intent),

  getActiveQueries: () => get().queries.filter((q) => q.status === "active"),

  getQueriesByProduct: (productId) =>
    get().queries.filter((q) => q.productIds.includes(productId)),
}));
