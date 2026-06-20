import type { AIModel, RankingResult } from "@/types/monitor";

type JsonRecord = Record<string, unknown>;

export interface StructuredMonitorOutput {
  result: RankingResult;
  raw: JsonRecord;
}

function isRecord(value: unknown): value is JsonRecord {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function parseJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function parseStructuredMonitorOutput(
  outputs: Record<string, unknown> | undefined,
  expectedPlatform: AIModel
): StructuredMonitorOutput | null {
  const parsed = parseJson(outputs?.result_json);
  if (!isRecord(parsed) || parsed.schemaVersion !== "1.0") {
    return null;
  }

  const platform = parsed.platform;
  const analysis = parsed.analysis;
  const quality = parsed.quality;
  const execution = parsed.execution;
  if (
    !isRecord(platform) ||
    !isRecord(analysis) ||
    !isRecord(quality) ||
    !isRecord(execution)
  ) {
    return null;
  }

  const platformId = asString(platform.id);
  const answer = asString(outputs?.raw_answer) ?? asString(parsed.answer) ?? "";
  const mentioned = analysis.mentioned;
  if (platformId !== expectedPlatform || typeof mentioned !== "boolean") {
    return null;
  }

  const rawPosition = analysis.position;
  const position =
    rawPosition === null
      ? null
      : Number.isInteger(rawPosition) && Number(rawPosition) > 0
        ? Number(rawPosition)
        : null;
  const rawSentiment = asString(analysis.sentimentLabel);
  const sentiment =
    rawSentiment === "positive" ||
    rawSentiment === "neutral" ||
    rawSentiment === "negative"
      ? rawSentiment
      : null;
  const rawPositionBasis = asString(analysis.positionBasis);
  const positionBasis =
    rawPositionBasis === "explicit_order" ||
    rawPositionBasis === "list_order" ||
    rawPositionBasis === "platform_rank"
      ? rawPositionBasis
      : "unknown";
  const citations = Array.isArray(parsed.citations)
    ? parsed.citations
        .map((citation) => (isRecord(citation) ? asString(citation.url) : null))
        .filter((url): url is string => !!url)
    : [];
  const evidence = asStringArray(analysis.sentimentEvidence);
  const sentimentScore = asFiniteNumber(analysis.sentimentScore);
  const confidence = asFiniteNumber(quality.confidence);
  const warnings = asStringArray(quality.warnings);

  return {
    raw: parsed,
    result: {
      model: expectedPlatform,
      mentioned,
      position,
      positionBasis,
      sentiment,
      sentimentScore:
        sentimentScore !== null && sentimentScore >= 0 && sentimentScore <= 100
          ? sentimentScore
          : null,
      sentimentEvidence: evidence,
      context: evidence[0] ?? "",
      citations,
      fullResponse: answer,
      timestamp: asString(execution.completedAt) ?? new Date().toISOString(),
      sourceType:
        platform.sourceType === "first_party_product_rpa"
          ? "first_party_product_rpa"
          : "official_model_api",
      collectionMode: platform.collectionMode === "rpa" ? "rpa" : "api",
      confidence:
        confidence !== null && confidence >= 0 && confidence <= 1
          ? confidence
          : null,
      parseStatus:
        quality.parseStatus === "success"
          ? "success"
          : quality.parseStatus === "partial"
            ? "partial"
            : "failed",
      warnings,
      requestId: asString(parsed.requestId) ?? undefined,
      workflowVersion: asString(execution.workflowVersion) ?? undefined,
      promptVersion: asString(execution.promptVersion) ?? undefined,
    },
  };
}
