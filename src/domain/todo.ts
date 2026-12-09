/**
 * Domain: модель задачи и правила её проверки.
 *
 * В этом модуле нет Vue, Pinia, localStorage, DOM и других браузерных API —
 * только типы и чистые функции. Поэтому правила используют и интерфейс,
 * и сценарии приложения.
 */

export const PRIORITY_MIN = 0;
export const PRIORITY_MAX = 3;

/** Приоритет: 0 — самый низкий, 3 — самый высокий. */
export type Priority = 0 | 1 | 2 | 3;

export interface Todo {
  id: string;
  /** Владелец задачи — задачи разных пользователей не пересекаются. */
  userId: string;
  title: string;
  completed: boolean;
  /** Дата и время начала в локальном времени пользователя, формат `YYYY-MM-DDTHH:mm`. */
  startDate?: string;
  /** Дедлайн в локальном времени пользователя, формат `YYYY-MM-DDTHH:mm`. */
  dueDate?: string;
  priority: Priority;
  tags: string[];
}

/** Ошибки по полям формы: ключ — имя поля, значение — текст для пользователя. */
export type TodoErrors = Record<string, string>;

export type ValidationResult = { ok: true } | { ok: false; errors: TodoErrors };

/** Данные, которые приходят в правила из формы или сценария. */
export interface TodoDraft {
  title?: string;
  startDate?: string | null;
  dueDate?: string | null;
  priority?: number;
  /** Метки можно передать списком или строкой через запятую. */
  tags?: readonly string[] | string;
}

export function isValidPriority(value: unknown): value is Priority {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= PRIORITY_MIN &&
    value <= PRIORITY_MAX
  );
}

/**
 * Разбирает дату в формате `YYYY-MM-DDTHH:mm` (или ISO) как локальное время.
 * Возвращает `undefined`, если значение пустое или некорректное.
 */
export function parseLocalDate(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? undefined : time;
}

/** Приводит метки к аккуратному списку: обрезает пробелы, убирает пустые и повторы. */
export function normalizeTags(value: readonly string[] | string | undefined): string[] {
  const raw = typeof value === 'string' ? value.split(',') : (value ?? []);
  const tags: string[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const tag = item.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }

  return tags;
}

/**
 * Проверяет данные задачи. Правила вызывают и форма, и сценарии,
 * поэтому некорректные данные не сохраняются ни через интерфейс, ни напрямую.
 */
export function validateTodoInput(
  input: TodoDraft,
  options: { requireTitle?: boolean } = {},
): ValidationResult {
  const errors: TodoErrors = {};
  const requireTitle = options.requireTitle ?? true;

  if (requireTitle && (!input.title || !input.title.trim())) {
    errors.title = 'Название задачи не может быть пустым';
  }

  if (input.priority !== undefined && !isValidPriority(input.priority)) {
    errors.priority = 'Приоритет должен быть целым числом от 0 до 3';
  }

  const rawStart = input.startDate ?? undefined;
  const rawDue = input.dueDate ?? undefined;

  if (rawStart && parseLocalDate(rawStart) === undefined) {
    errors.startDate = 'Некорректная дата начала';
  }
  if (rawDue && parseLocalDate(rawDue) === undefined) {
    errors.dueDate = 'Некорректная дата дедлайна';
  }

  const start = parseLocalDate(rawStart);
  const due = parseLocalDate(rawDue);

  // Начало и дедлайн независимы: порядок проверяется, только когда заданы обе даты.
  if (start !== undefined && due !== undefined && due < start) {
    errors.dueDate = 'Дедлайн не может быть раньше начала';
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}

export interface NormalizeFallback {
  id: string;
  userId: string;
}

/**
 * Приводит произвольные сохранённые данные к актуальной модели:
 * старые задачи лабы №9 (`done`, числовой `id`, без новых полей) и
 * повреждённые записи получают значения по умолчанию.
 */
export function normalizeTodo(raw: unknown, fallback: NormalizeFallback): Todo | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const value = raw as Record<string, unknown>;

  const id =
    typeof value.id === 'string' && value.id
      ? value.id
      : typeof value.id === 'number'
        ? String(value.id)
        : fallback.id;

  const userId = typeof value.userId === 'string' && value.userId ? value.userId : fallback.userId;

  const title =
    typeof value.title === 'string' && value.title.trim() ? value.title.trim() : 'Без названия';

  const todo: Todo = {
    id,
    userId,
    title,
    completed: value.completed === true || value.done === true,
    priority: isValidPriority(value.priority) ? value.priority : 0,
    tags: normalizeTags(
      Array.isArray(value.tags)
        ? value.tags.filter((tag): tag is string => typeof tag === 'string')
        : undefined,
    ),
  };

  const startDate = typeof value.startDate === 'string' ? value.startDate : undefined;
  const dueDate = typeof value.dueDate === 'string' ? value.dueDate : undefined;

  if (startDate && parseLocalDate(startDate) !== undefined) todo.startDate = startDate;
  if (dueDate && parseLocalDate(dueDate) !== undefined) todo.dueDate = dueDate;

  return todo;
}
