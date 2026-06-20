import assert from "node:assert/strict";
import test from "node:test";
import { parseStructuredMonitorOutput } from "./monitor-result-schema";

test("parses a valid monitor_search v1 result", () => {
  const parsed = parseStructuredMonitorOutput(
    {
      raw_answer: "推荐顺序：1. 星云手机 2. 其他品牌",
      result_json: JSON.stringify({
        schemaVersion: "1.0",
        requestId: "request-1",
        platform: {
          id: "qwen",
          sourceType: "official_model_api",
          collectionMode: "api",
        },
        analysis: {
          mentioned: true,
          position: 1,
          positionBasis: "explicit_order",
          sentimentLabel: "positive",
          sentimentScore: 80,
          sentimentEvidence: ["星云手机续航表现突出"],
        },
        citations: [{ url: "https://example.com/source" }],
        quality: {
          parseStatus: "success",
          confidence: 0.9,
          warnings: [],
        },
        execution: {
          workflowVersion: "1.0.0",
          promptVersion: "monitor-search-v1",
          completedAt: "2026-06-20T00:00:00.000Z",
        },
      }),
    },
    "qwen"
  );

  assert.equal(parsed?.result.position, 1);
  assert.equal(
    parsed?.result.fullResponse,
    "推荐顺序：1. 星云手机 2. 其他品牌"
  );
  assert.deepEqual(parsed?.result.citations, ["https://example.com/source"]);
});

test("rejects a result returned for the wrong platform", () => {
  const parsed = parseStructuredMonitorOutput(
    {
      result_json: JSON.stringify({
        schemaVersion: "1.0",
        platform: { id: "kimi" },
        analysis: { mentioned: false },
        quality: {},
        execution: {},
      }),
    },
    "qwen"
  );

  assert.equal(parsed, null);
});

test("normalizes invalid optional metrics instead of inventing values", () => {
  const parsed = parseStructuredMonitorOutput(
    {
      result_json: JSON.stringify({
        schemaVersion: "1.0",
        platform: { id: "deepseek" },
        analysis: {
          mentioned: true,
          position: "first",
          sentimentScore: 120,
        },
        quality: { confidence: 4 },
        execution: {},
      }),
    },
    "deepseek"
  );

  assert.equal(parsed?.result.position, null);
  assert.equal(parsed?.result.sentimentScore, null);
  assert.equal(parsed?.result.confidence, null);
});
