import { create } from "zustand";
import { DiagnosisRecord, DiagnosisType } from "@/types/diagnosis";
import { api } from "@/lib/api-client";
import { diagnosisFromDb, diagnosisToDb } from "@/lib/diagnosis-mapper";

interface DiagnosisState {
  records: DiagnosisRecord[];
  loading: boolean;
  error: string | null;

  fetchRecords: () => Promise<void>;
  addRecord: (
    record: Omit<DiagnosisRecord, "id" | "createdAt" | "updatedAt">
  ) => Promise<string | null>;
  updateRecord: (id: string, result: string) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  getRecordById: (id: string) => DiagnosisRecord | undefined;
  getRecordsByProduct: (productId: string) => DiagnosisRecord[];
  getRecordsByType: (type: DiagnosisType) => DiagnosisRecord[];
  getRecentRecords: (limit?: number) => DiagnosisRecord[];
}

export const useDiagnosisStore = create<DiagnosisState>((set, get) => ({
  records: [],
  loading: false,
  error: null,

  fetchRecords: async () => {
    const shouldShowLoading = get().records.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/diagnosis-records");
      set({ records: rows.map(diagnosisFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  addRecord: async (recordData) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>(
        "/api/diagnosis-records",
        diagnosisToDb(recordData)
      );
      const record = diagnosisFromDb(row);
      set((state) => ({ records: [record, ...state.records] }));
      return record.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  updateRecord: async (id, result) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/diagnosis-records/${id}`, {
        result,
      });
      const updated = diagnosisFromDb(row);
      set((state) => ({
        records: state.records.map((r) => (r.id === id ? updated : r)),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
    }
  },

  deleteRecord: async (id) => {
    const previous = get().records;
    set((state) => ({
      records: state.records.filter((r) => r.id !== id),
    }));

    try {
      await api.delete(`/api/diagnosis-records/${id}`);
    } catch (error) {
      set({
        records: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  getRecordById: (id) => get().records.find((r) => r.id === id),

  getRecordsByProduct: (productId) =>
    get()
      .records.filter((r) => r.productId === productId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),

  getRecordsByType: (type) =>
    get()
      .records.filter((r) => r.type === type)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),

  getRecentRecords: (limit = 10) =>
    [...get().records]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit),
}));
