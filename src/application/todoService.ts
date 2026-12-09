/**
 * Application: сценарии работы с задачами.
 *
 * Сценарии не импортируют Vue, Pinia, компоненты, конкретные адаптеры и
 * браузерные API. Идентификатор пользователя приходит аргументом,
 * хранилище и генератор идентификаторов — через зависимости.
 */

import type { Priority, Todo, TodoDraft, TodoErrors } from '../domain/todo';
import { normalizeTags, validateTodoInput } from '../domain/todo';
import type { TodoRepository } from './TodoRepository';

export interface TodoServiceDeps {
  repository: TodoRepository;
  /** Генератор идентификаторов передаётся снаружи (composition root). */
  createId: () => string;
}

export interface CreateTodoInput extends TodoDraft {
  title: string;
}

export interface UpdateTodoInput extends TodoDraft {
  id: string;
  title: string;
  /** `null` очищает дату, `undefined` оставляет прежнюю. */
  startDate?: string | null;
  dueDate?: string | null;
}

export type TodoResult = { ok: true; todo: Todo } | { ok: false; errors: TodoErrors };
export type RemoveResult = { ok: true } | { ok: false; errors: TodoErrors };

function normalizeDate(value: string | null | undefined): string | undefined {
  if (value === null || value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function notFound(): { ok: false; errors: TodoErrors } {
  return { ok: false, errors: { general: 'Задача не найдена' } };
}

export function createTodoService({ repository, createId }: TodoServiceDeps) {
  function load(userId: string): Todo[] {
    return repository.load(userId);
  }

  function create(userId: string, input: CreateTodoInput): TodoResult {
    const validation = validateTodoInput(input, { requireTitle: true });
    if (!validation.ok) return validation;

    const todo: Todo = {
      id: createId(),
      userId,
      title: input.title.trim(),
      completed: false,
      priority: (input.priority ?? 0) as Priority,
      tags: normalizeTags(input.tags),
    };

    const startDate = normalizeDate(input.startDate);
    const dueDate = normalizeDate(input.dueDate);
    if (startDate) todo.startDate = startDate;
    if (dueDate) todo.dueDate = dueDate;

    repository.save(userId, [...repository.load(userId), todo]);
    return { ok: true, todo };
  }

  function update(userId: string, input: UpdateTodoInput): TodoResult {
    const current = repository.load(userId);
    const index = current.findIndex((todo) => todo.id === input.id);
    if (index === -1) return notFound();

    const previous = current[index];
    const candidate: Todo = {
      ...previous,
      title: input.title.trim(),
      priority: (input.priority ?? previous.priority) as Priority,
      tags: input.tags === undefined ? previous.tags : normalizeTags(input.tags),
    };

    const startDate =
      input.startDate === undefined ? previous.startDate : normalizeDate(input.startDate);
    const dueDate = input.dueDate === undefined ? previous.dueDate : normalizeDate(input.dueDate);

    if (startDate) candidate.startDate = startDate;
    else delete candidate.startDate;

    if (dueDate) candidate.dueDate = dueDate;
    else delete candidate.dueDate;

    const validation = validateTodoInput(candidate, { requireTitle: true });
    if (!validation.ok) return validation;

    const next = [...current];
    next[index] = candidate;
    repository.save(userId, next);
    return { ok: true, todo: candidate };
  }

  function toggle(userId: string, id: string): TodoResult {
    const current = repository.load(userId);
    const index = current.findIndex((todo) => todo.id === id);
    if (index === -1) return notFound();

    const next = [...current];
    next[index] = { ...next[index], completed: !next[index].completed };
    repository.save(userId, next);
    return { ok: true, todo: next[index] };
  }

  function remove(userId: string, id: string): RemoveResult {
    const current = repository.load(userId);
    const next = current.filter((todo) => todo.id !== id);
    if (next.length === current.length) return notFound();

    repository.save(userId, next);
    return { ok: true };
  }

  return { load, create, update, toggle, remove };
}

export type TodoService = ReturnType<typeof createTodoService>;
