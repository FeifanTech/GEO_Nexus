import type { RankingResult } from "@/types/monitor";

type ParsedMonitorResult = Pick<
  RankingResult,
  "mentioned" | "position" | "sentiment" | "context"
>;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Legacy fallback parser used until the Dify workflow returns schema v1 JSON.
 * It never invents a ranking: unknown positions remain null.
 */
export function parseMonitorResponse(
  response: string,
  targetBrand: string
): ParsedMonitorResult {
  const normalizedBrand = targetBrand.trim();
  if (!normalizedBrand) {
    return {
      mentioned: false,
      position: null,
      sentiment: null,
      context: "",
    };
  }

  const lowerResponse = response.toLowerCase();
  const lowerBrand = normalizedBrand.toLowerCase();
  const mentioned = lowerResponse.includes(lowerBrand);
  const escapedBrand = escapeRegExp(normalizedBrand);

  let position: number | null = null;
  const rankPatterns = [
    new RegExp(`${escapedBrand}[^。\\n]*(?:排名|位列|第)\\s*(\\d+)`, "i"),
    new RegExp(`(?:第|排名)\\s*(\\d+)[^。\\n]*${escapedBrand}`, "i"),
    new RegExp(`(?:^|\\n)\\s*(\\d+)[.、]\\s*[^\\n]*${escapedBrand}`, "i"),
  ];

  for (const pattern of rankPatterns) {
    const match = response.match(pattern);
    const parsed = match?.[1] ? Number.parseInt(match[1], 10) : Number.NaN;
    if (Number.isInteger(parsed) && parsed > 0 && parsed <= 100) {
      position = parsed;
      break;
    }
  }

  let sentiment: RankingResult["sentiment"] = null;
  if (mentioned) {
    const positiveWords = [
      "推荐",
      "好用",
      "优秀",
      "不错",
      "值得",
      "喜欢",
      "满意",
      "好评",
      "性价比高",
    ];
    const negativeWords = [
      "不推荐",
      "差",
      "问题",
      "缺点",
      "不好",
      "差评",
      "避坑",
      "踩雷",
    ];
    const hasPositive = positiveWords.some((word) => response.includes(word));
    const hasNegative = negativeWords.some((word) => response.includes(word));

    if (hasPositive !== hasNegative) {
      sentiment = hasPositive ? "positive" : "negative";
    } else {
      sentiment = "neutral";
    }
  }

  let context = "";
  if (mentioned) {
    const index = lowerResponse.indexOf(lowerBrand);
    const start = Math.max(0, index - 50);
    const end = Math.min(response.length, index + normalizedBrand.length + 100);
    context = response.slice(start, end).trim();
    if (start > 0) context = `...${context}`;
    if (end < response.length) context = `${context}...`;
  }

  return { mentioned, position, sentiment, context };
}
