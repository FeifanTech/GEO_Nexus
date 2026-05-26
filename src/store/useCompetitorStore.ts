import { create } from "zustand";
import { Competitor, CompetitorFormData } from "@/types/competitor";
import { api } from "@/lib/api-client";
import { competitorFromDb, competitorToDb } from "@/lib/competitor-mapper";

interface CompetitorState {
  competitors: Competitor[];
  currentCompetitor: Competitor | null;
  loading: boolean;
  error: string | null;

  fetchCompetitors: () => Promise<void>;
  addCompetitor: (data: CompetitorFormData) => Promise<string | null>;
  updateCompetitor: (
    id: string,
    data: Partial<CompetitorFormData>
  ) => Promise<void>;
  deleteCompetitor: (id: string) => Promise<void>;
  setCurrentCompetitor: (competitor: Competitor | null) => void;
  getCompetitorById: (id: string) => Competitor | undefined;
  getCompetitorsByCategory: (category: string) => Competitor[];
  searchCompetitors: (query: string) => Competitor[];
}

export const useCompetitorStore = create<CompetitorState>((set, get) => ({
  competitors: [],
  currentCompetitor: null,
  loading: false,
  error: null,

  fetchCompetitors: async () => {
    const shouldShowLoading = get().competitors.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/competitors");
      set({ competitors: rows.map(competitorFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  addCompetitor: async (data) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>("/api/competitors", competitorToDb(data));
      const competitor = competitorFromDb(row);
      set((state) => ({
        competitors: [...state.competitors, competitor],
      }));
      return competitor.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  updateCompetitor: async (id, data) => {
    const previous = get().competitors;
    set((state) => ({
      competitors: state.competitors.map((c) =>
        c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c
      ),
    }));

    try {
      const existing = get().competitors.find((c) => c.id === id);
      if (!existing) return;
      const merged = { ...existing, ...data };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(
        `/api/competitors/${id}`,
        competitorToDb(merged)
      );
      const updated = competitorFromDb(row);
      set((state) => ({
        competitors: state.competitors.map((c) => (c.id === id ? updated : c)),
      }));
    } catch (error) {
      set({
        competitors: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  deleteCompetitor: async (id) => {
    const previous = get().competitors;
    set((state) => ({
      competitors: state.competitors.filter((c) => c.id !== id),
    }));

    try {
      await api.delete(`/api/competitors/${id}`);
    } catch (error) {
      set({
        competitors: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  setCurrentCompetitor: (competitor) => set({ currentCompetitor: competitor }),

  getCompetitorById: (id) => get().competitors.find((c) => c.id === id),

  getCompetitorsByCategory: (category) =>
    get().competitors.filter((c) => c.category === category),

  searchCompetitors: (query) => {
    const q = query.toLowerCase();
    return get().competitors.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    );
  },
}));
