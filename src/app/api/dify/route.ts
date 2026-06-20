import { NextRequest } from "next/server";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";
import { getDifyConfigForUser } from "@/lib/dify-config";
import { buildWorkflowInputs, extractWorkflowText } from "@/lib/dify-workflow";

export const dynamic = "force-dynamic";

/**
 * 统一 Dify Workflow API（GEO_Nexus.yml / mode: workflow）
 *
 * task_type:
 * - diagnosis_rank | diagnosis_competitor | diagnosis_sentiment
 * - content_pdp | content_review | content_social
 * - monitor_search
 */

const TASK_TYPES = new Set([
  "diagnosis_rank",
  "diagnosis_competitor",
  "diagnosis_sentiment",
  "content_pdp",
  "content_review",
  "content_social",
  "monitor_search",
]);

export interface UnifiedRequestBody {
  task_type: string;
  inputs?: Record<string, string>;
  query?: string;
  response_mode?: "streaming" | "blocking";
}

function validateRequestBody(value: unknown): UnifiedRequestBody | null {
  if (!value || typeof value !== "object") return null;
  const body = value as Record<string, unknown>;

  if (typeof body.task_type !== "string" || !TASK_TYPES.has(body.task_type)) {
    return null;
  }
  if (
    body.response_mode !== undefined &&
    body.response_mode !== "streaming" &&
    body.response_mode !== "blocking"
  ) {
    return null;
  }
  if (body.query !== undefined && typeof body.query !== "string") {
    return null;
  }
  if (body.inputs !== undefined) {
    if (!body.inputs || typeof body.inputs !== "object") return null;
    const values = Object.values(body.inputs as Record<string, unknown>);
    if (values.some((item) => typeof item !== "string")) return null;
  }

  return body as unknown as UnifiedRequestBody;
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) {
      return unauthorizedResponse();
    }

    const body = validateRequestBody(await request.json());
    if (!body) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const { apiKey, baseUrl } = await getDifyConfigForUser(userId);

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "DIFY_API_KEY is not configured",
          message: "请在「系统设置」中配置 Dify API Key",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const inputs = buildWorkflowInputs(
      body.task_type,
      body.inputs ?? {},
      body.query
    );
    if (!inputs.request_id) {
      inputs.request_id = crypto.randomUUID();
    }
    if (!inputs.schema_version) {
      inputs.schema_version = "1.0";
    }

    const requestBody = {
      inputs,
      user: `geo-nexus:${userId}`,
      response_mode: body.response_mode || "streaming",
    };

    const endpoint = `${baseUrl}/workflows/run`;

    console.log(
      `[Dify Workflow] task=${body.task_type} request=${inputs.request_id} mode=${requestBody.response_mode}`
    );

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
      signal: request.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Dify Workflow error:", errorText);
      const isUnauthorized = response.status === 401;
      return new Response(
        JSON.stringify({
          error: isUnauthorized ? "Dify API Key 无效" : "Dify API error",
          status: response.status,
          message: isUnauthorized
            ? "请在 Dify 控制台确认已导入并发布 GEO_Nexus 工作流，然后在「系统设置」更新有效的 API Key（Workflow 类型应用的 app- 密钥）。若使用私有化部署，请同时检查 API Base URL。"
            : undefined,
          details: errorText,
        }),
        {
          status: response.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    if (requestBody.response_mode === "streaming") {
      return new Response(response.body, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        },
      });
    }

    const data = await response.json();
    const outputs =
      (data as { data?: { outputs?: Record<string, unknown> } }).data
        ?.outputs ?? (data as { outputs?: Record<string, unknown> }).outputs;
    const answer = extractWorkflowText(outputs);

    return new Response(
      JSON.stringify({
        answer,
        outputs,
        workflow_run_id: (data as { workflow_run_id?: string }).workflow_run_id,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Dify API error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
