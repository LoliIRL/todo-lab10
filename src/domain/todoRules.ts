// domain/todoRules.ts
// Только чистые функции. Входной массив не мутирую.

import type { Todo } from './todo';

// Задачи без дат уходят в конец — считаю отсутствующую дату "бесконечно далёкой".
function dateValue(iso?: string): number {
  if (!iso) return Infinity;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? Infinity : t;
}

export function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.priority !== b.priority) return b.priority - a.priority;
    const dueDiff = dateValue(a.dueDate) - dateValue(b.dueDate);
    if (dueDiff !== 0) return dueDiff;
    return dateValue(a.startDate) - dateValue(b.startDate);
  });
}

function isSameLocalDay(iso: string, now: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function getWeekRange(now: Date): { start: Date; end: Date } {
  const start = new Date(now);
  const day = start.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export function todosDueToday(todos: Todo[], now: Date): Todo[] {
  return todos.filter((t) => t.dueDate && isSameLocalDay(t.dueDate, now));
}

export function todosDueThisWeek(todos: Todo[], now: Date): Todo[] {
  const { start, end } = getWeekRange(now);
  return todos.filter((t) => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate).getTime();
    return !Number.isNaN(d) && d >= start.getTime() && d <= end.getTime();
  });
}

export function filterTodos(todos: Todo[], query: string, tag?: string): Todo[] {
  const q = query.trim().toLowerCase();
  return todos.filter((t) => {
    const matchesQuery = !q || t.title.toLowerCase().includes(q);
    const matchesTag = !tag || t.tags.includes(tag);
    return matchesQuery && matchesTag;
  });
}