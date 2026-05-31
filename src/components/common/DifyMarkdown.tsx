"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { normalizeDifyMarkdown } from "@/lib/normalize-dify-markdown";
import { cn } from "@/lib/utils";

interface DifyMarkdownProps {
  content: string;
  className?: string;
}

const markdownComponents: Components = {
  pre({ children }) {
    return (
      <pre className="my-3 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
        {children}
      </pre>
    );
  },
  code({ className, children, ...props }) {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return (
        <code className={cn("font-mono text-sm", className)} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm text-slate-800"
        {...props}
      >
        {children}
      </code>
    );
  },
  table({ children }) {
    return (
      <div className="my-4 overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">{children}</table>
      </div>
    );
  },
  th({ children }) {
    return (
      <th className="border border-slate-200 bg-slate-100 px-3 py-2 text-left font-semibold text-slate-900">
        {children}
      </th>
    );
  },
  td({ children }) {
    return (
      <td className="border border-slate-200 px-3 py-2 text-slate-700">
        {children}
      </td>
    );
  },
};

export function DifyMarkdown({ content, className }: DifyMarkdownProps) {
  const normalized = normalizeDifyMarkdown(content);
  if (!normalized) return null;

  return (
    <article
      className={cn(
        "prose prose-slate prose-sm max-w-none",
        "prose-headings:font-semibold prose-headings:text-slate-900",
        "prose-p:leading-relaxed prose-p:text-slate-700",
        "prose-li:text-slate-700",
        "prose-strong:text-slate-900",
        "prose-a:text-blue-600",
        "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit",
        "prose-code:before:content-none prose-code:after:content-none",
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {normalized}
      </ReactMarkdown>
    </article>
  );
}
