// application/todoService.ts
// Сценарии. Получают userId снаружи, repository — через замыкание.

import type { Todo, Priority } from '../domain/todo';
import { validateTodo } from '../domain/todo';
import type { TodoRepository } from './TodoRepository';

export interface CreateTodoInput {
  title: string;
  startDate?: string;
  dueDate?: string;
  priority?: Priority;
  tags?: string[];
}

export interface UpdateTodoInput {
  id: string;
  title?: string;
  startDate?: string | null;
  dueDate?: string | null;
  priority?: Priority;
  tags?: string[];
}

type Ok<T> = { ok: true; todo: T };
type Err = { ok: false; errors: Record<string, string> };

export function createTodoService(repository: TodoRepository) {
  return {
    load(userId: string): Todo[] {
      return repository.load(userId);
    },

    create(userId: string, input: CreateTodoInput): Ok<Todo> | Err {
      const validation = validateTodo(input);
      if (!validation.ok) return validation;

      const newTodo: Todo = {
        id: crypto.randomUUID(),
        userId,
        title: input.title.trim(),
        completed: false,
        startDate: input.startDate,
        dueDate: input.dueDate,
        priority: input.priority ?? 0,
        tags: input.tags ?? [],
      };

      const current = repository.load(userId);
      repository.save(userId, [...current, newTodo]);
      return { ok: true, todo: newTodo };
    },

    update(userId: string, input: UpdateTodoInput): Ok<Todo> | Err {
      const current = repository.load(userId);
      const index = current.findIndex((t) => t.id === input.id);
      if (index === -1) return { ok: false, errors: { general: 'Задача не найдена' } };

      const old = current[index];
      const candidate: Todo = {
        ...old,
        title: input.title ?? old.title,
        startDate: input.startDate === null ? undefined : (input.startDate ?? old.startDate),
        dueDate: input.dueDate === null ? undefined : (input.dueDate ?? old.dueDate),
        priority: input.priority ?? old.priority,
        tags: input.tags ?? old.tags,
      };

      const validation = validateTodo(candidate);
      if (!validation.ok) return validation;

      const next = [...current];
      next[index] = candidate;
      repository.save(userId, next);
      return { ok: true, todo: candidate };
    },

    toggle(userId: string, id: string): Ok<Todo> | Err {
      const current = repository.load(userId);
      const index = current.findIndex((t) => t.id === id);
      if (index === -1) return { ok: false, errors: { general: 'Задача не найдена' } };

      const next = [...current];
      next[index] = { ...next[index], completed: !next[index].completed };
      repository.save(userId, next);
      return { ok: true, todo: next[index] };
    },

    remove(userId: string, id: string): { ok: true } | Err {
      const current = repository.load(userId);
      const next = current.filter((t) => t.id !== id);
      if (next.length === current.length) {
        return { ok: false, errors: { general: 'Задача не найдена' } };
      }
      repository.save(userId, next);
      return { ok: true };
    },
  };
}

export type TodoService = ReturnType<typeof createTodoService>;