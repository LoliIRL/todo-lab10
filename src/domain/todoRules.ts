/**
 * Domain: правила сортировки, отбора по датам и поиска.
 *
 * Все функции чистые: входной массив не изменяется, результат — новый массив.
 * Текущее время передаётся аргументом, поэтому правило можно проверить
 * без «часов» внутри модуля.
 */

import type { Todo } from './todo';
import { parseLocalDate } from './todo';

/** Задачи без даты считаем «бесконечно поздними»: они уходят в конец группы. */
const NO_DATE = Number.POSITIVE_INFINITY;

function dateRank(value?: string): number {
  return parseLocalDate(value) ?? NO_DATE;
}

function compareTodos(a: Todo, b: Todo): number {
  // 1. Выполненные задачи всегда ниже невыполненных.
  if (a.completed !== b.completed) return a.completed ? 1 : -1;

  // 2. Чем выше приоритет, тем раньше задача.
  if (a.priority !== b.priority) return b.priority - a.priority;

  // 3. Ближайший дедлайн раньше; задачи без дедлайна — в конце.
  const dueA = dateRank(a.dueDate);
  const dueB = dateRank(b.dueDate);
  if (dueA !== dueB) return dueA < dueB ? -1 : 1;

  // 4. Более раннее начало раньше; задачи без начала — в конце.
  const startA = dateRank(a.startDate);
  const startB = dateRank(b.startDate);
  if (startA !== startB) return startA < startB ? -1 : 1;

  return 0;
}

/** Порядок: невыполненные → выполненные, приоритет ↓, дедлайн ↑, начало ↑. */
export function sortTodos(todos: readonly Todo[]): Todo[] {
  return [...todos].sort(compareTodos);
}

/** Понедельник текущей календарной недели, 00:00 локального времени. */
export function startOfWeek(now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const day = start.getDay(); // 0 — воскресенье
  const daysFromMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - daysFromMonday);
  return start;
}

function isSameLocalDay(iso: string, now: Date): boolean {
  const date = new Date(iso);
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

/** Задачи с дедлайном в текущий календарный день (только дедлайн, местное время). */
export function todosDueToday(todos: readonly Todo[], now: Date): Todo[] {
  return todos.filter((todo) => todo.dueDate !== undefined && isSameLocalDay(todo.dueDate, now));
}

/**
 * Задачи с дедлайном на текущей неделе: с понедельника по воскресенье,
 * включая уже прошедшие дни этой недели.
 */
export function todosDueThisWeek(todos: readonly Todo[], now: Date): Todo[] {
  const from = startOfWeek(now);
  const to = new Date(from);
  to.setDate(to.getDate() + 7); // правая граница не включается

  return todos.filter((todo) => {
    const time = parseLocalDate(todo.dueDate);
    return time !== undefined && time >= from.getTime() && time < to.getTime();
  });
}

/** Поиск по названию и метке: условия применяются совместно. */
export function filterTodos(todos: readonly Todo[], query: string, tag?: string): Todo[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedTag = tag?.trim().toLowerCase();

  return todos.filter((todo) => {
    const matchesQuery = !normalizedQuery || todo.title.toLowerCase().includes(normalizedQuery);
    const matchesTag =
      !normalizedTag || todo.tags.some((item) => item.toLowerCase() === normalizedTag);
    return matchesQuery && matchesTag;
  });
}

/** Метки текущего пользователя — для выпадающего фильтра. */
export function collectTags(todos: readonly Todo[]): string[] {
  const tags = new Set<string>();
  for (const todo of todos) {
    for (const tag of todo.tags) tags.add(tag);
  }
  return [...tags].sort((a, b) => a.localeCompare(b, 'ru'));
}
