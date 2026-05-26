import type { Task, TaskFormData } from "@/types/task";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function taskFromDb(row: any): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    productId: row.productId,
    type: row.type,
    status: row.status,
    priority: row.priority,
    checklist: row.checklist ?? [],
    assignee: row.assignee ?? "",
    dueDate: row.dueDate ? new Date(row.dueDate).toISOString() : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function taskToDb(data: Partial<TaskFormData>) {
  return {
    title: data.title,
    description: data.description,
    productId: data.productId,
    type: data.type,
    status: data.status,
    priority: data.priority,
    checklist: data.checklist ?? [],
    assignee: data.assignee,
    dueDate: data.dueDate,
  };
}
