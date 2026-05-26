import type { DiagnosisRecord } from "@/types/diagnosis";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function diagnosisFromDb(row: any): DiagnosisRecord {
  const created = new Date(row.createdAt).toISOString();
  return {
    id: row.id,
    productId: row.productId ?? "",
    productName: row.productName,
    type: row.type,
    query: row.query,
    result: row.response,
    createdAt: created,
    updatedAt: created,
  };
}

export function diagnosisToDb(
  data: Omit<DiagnosisRecord, "id" | "createdAt" | "updatedAt">
) {
  return {
    productId: data.productId || null,
    productName: data.productName,
    type: data.type,
    query: data.query,
    response: data.result,
  };
}
