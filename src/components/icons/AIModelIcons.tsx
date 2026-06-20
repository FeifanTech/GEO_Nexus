import { Brain, Moon, MessageSquare, Sparkles, LucideIcon } from "lucide-react";
import { AIModel } from "@/types/monitor";

export const AI_MODEL_ICONS: Record<AIModel, LucideIcon> = {
  qwen: MessageSquare,
  deepseek: Brain,
  doubao: Sparkles,
  kimi: Moon,
};

interface AIModelIconProps {
  model: AIModel;
  className?: string;
}

export function AIModelIcon({
  model,
  className = "h-5 w-5",
}: AIModelIconProps) {
  const Icon = AI_MODEL_ICONS[model];
  return <Icon className={className} />;
}
