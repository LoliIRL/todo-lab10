// domain/todo.ts
// Только типы и чистые функции. Никакого Vue, Pinia, localStorage.

export type Priority = 0 | 1 | 2 | 3;

export interface Todo {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  startDate?: string;
  dueDate?: string;
  priority: Priority;
  tags: string[];
}

export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string> };

export function validateTodo(input: {
  startDate?: string;
  dueDate?: string;
  priority?: number;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.priority !== undefined) {
    if (!Number.isInteger(input.priority) || input.priority < 0 || input.priority > 3) {
      errors.priority = 'Приоритет должен быть целым числом от 0 до 3';
    }
  }

  const start = input.startDate ? new Date(input.startDate).getTime() : undefined;
  const due = input.dueDate ? new Date(input.dueDate).getTime() : undefined;

  if (input.startDate && Number.isNaN(start)) errors.startDate = 'Некорректная дата начала';
  if (input.dueDate && Number.isNaN(due)) errors.dueDate = 'Некорректная дата дедлайна';

  if (start !== undefined && due !== undefined && !Number.isNaN(start) && !Number.isNaN(due) && due < start) {
    errors.dueDate = 'Дедлайн не может быть раньше начала';
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}

export function normalizeTodo(raw: Partial<Todo> & { id: string; userId: string; title: string }): Todo {
  return {
    id: raw.id,
    userId: raw.userId,
    title: raw.title,
    completed: raw.completed ?? false,
    startDate: raw.startDate,
    dueDate: raw.dueDate,
    priority: (raw.priority ?? 0) as Priority,
    tags: raw.tags ?? [],
  };
}