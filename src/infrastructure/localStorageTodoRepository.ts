// infrastructure/localStorageTodoRepository.ts
// Адаптер localStorage + миграция старых данных из лабы №9.

import type { TodoRepository } from '../application/TodoRepository';
import type { Todo } from '../domain/todo';
import { normalizeTodo } from '../domain/todo';

const STORAGE_KEY = 'todo-app-tasks-v2';
const LEGACY_KEYS = ['todo', 'todos', 'pinia-todo'];

type StorageShape = Record<string, Todo[]>;

export function createLocalStorageTodoRepository(): TodoRepository {
  function readAll(): StorageShape {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as StorageShape;
        }
      } catch {
        console.warn('todo: повреждённые данные в новом ключе, игнорирую');
      }
    }

    for (const legacyKey of LEGACY_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (!legacyRaw) continue;

      try {
        const legacy = JSON.parse(legacyRaw);

        if (Array.isArray(legacy)) {
          const normalized = legacy.map((t: any) =>
            normalizeTodo({
              ...t,
              userId: t.userId ?? 'legacy-user',
              id: t.id ?? crypto.randomUUID(),
              title: t.title ?? 'Без названия',
            })
          );
          const grouped: StorageShape = {};
          for (const todo of normalized) {
            if (!grouped[todo.userId]) grouped[todo.userId] = [];
            grouped[todo.userId].push(todo);
          }
          return grouped;
        }

        if (legacy && typeof legacy === 'object') {
          const result: StorageShape = {};
          for (const [userId, todos] of Object.entries(legacy)) {
            if (!Array.isArray(todos)) continue;
            result[userId] = todos.map((t: any) =>
              normalizeTodo({
                ...t,
                userId,
                id: t.id ?? crypto.randomUUID(),
                title: t.title ?? 'Без названия',
              })
            );
          }
          return result;
        }
      } catch {
        console.warn(`todo: повреждённые данные в старом ключе ${legacyKey}, пропускаю`);
      }
    }

    return {};
  }

  function writeAll(data: StorageShape): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('todo: не удалось сохранить в localStorage', e);
    }
  }

  return {
    load(userId: string): Todo[] {
      const all = readAll();
      return [...(all[userId] ?? [])];
    },
    save(userId: string, todos: Todo[]): void {
      const all = readAll();
      all[userId] = todos;
      writeAll(all);
    },
  };
}