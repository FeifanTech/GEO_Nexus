import assert from "node:assert/strict";
import test from "node:test";
import { parseMonitorResponse } from "./monitor-parser";

test("keeps position null when the answer mentions a brand without a rank", () => {
  const result = parseMonitorResponse(
    "如果重视续航，可以考虑星云手机，它的系统体验比较稳定。",
    "星云手机"
  );

  assert.equal(result.mentioned, true);
  assert.equal(result.position, null);
});

test("extracts an explicit numbered-list position", () => {
  const result = parseMonitorResponse(
    "1. 甲品牌\n2. 星云手机\n3. 乙品牌",
    "星云手机"
  );

  assert.equal(result.mentioned, true);
  assert.equal(result.position, 2);
});

test("escapes regular-expression characters in brand names", () => {
  const result = parseMonitorResponse(
    "推荐列表：第 3 名是 ACME+ Pro，适合专业用户。",
    "ACME+ Pro"
  );

  assert.equal(result.mentioned, true);
  assert.equal(result.position, 3);
});

test("does not infer sentiment or position when the brand is absent", () => {
  const result = parseMonitorResponse(
    "可以根据预算、续航和售后服务综合选择。",
    "星云手机"
  );

  assert.deepEqual(result, {
    mentioned: false,
    position: null,
    sentiment: null,
    context: "",
  });
});
