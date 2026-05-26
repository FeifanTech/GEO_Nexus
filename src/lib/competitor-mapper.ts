import type { Competitor, CompetitorFormData } from "@/types/competitor";

type CompetitorMeta = {
  category?: string;
  priceRange?: string;
  targetAudience?: string;
  notes?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function competitorFromDb(row: any): Competitor {
  let meta: CompetitorMeta = {};
  if (row.description) {
    try {
      meta = JSON.parse(row.description) as CompetitorMeta;
    } catch {
      meta = { notes: row.description };
    }
  }

  return {
    id: row.id,
    name: row.name,
    category: meta.category ?? "",
    advantages: row.advantages ?? [],
    disadvantages: row.disadvantages ?? [],
    priceRange: meta.priceRange ?? "",
    targetAudience: meta.targetAudience ?? "",
    mainPlatforms: row.channels ?? [],
    notes: meta.notes ?? "",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function competitorToDb(data: Partial<CompetitorFormData>) {
  const meta: CompetitorMeta = {
    category: data.category,
    priceRange: data.priceRange,
    targetAudience: data.targetAudience,
    notes: data.notes,
  };

  return {
    name: data.name,
    advantages: data.advantages ?? [],
    disadvantages: data.disadvantages ?? [],
    channels: data.mainPlatforms ?? [],
    description: JSON.stringify(meta),
  };
}
