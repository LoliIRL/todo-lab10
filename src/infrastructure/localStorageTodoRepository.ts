/**
 * Infrastructure: адаптер хранения задач в localStorage.
 *
 * Здесь же находится перенос данных из лабы №9. Задачи тогда сохранял
 * pinia-plugin-persistedstate под ключом `todo` в виде `{ "tasks": [...] }`,
 * где у задачи были поля `id`, `title`, `done`, `userId`.
 */

import type { TodoRepository } from '../application/TodoRepository';
import type { Todo } from '../domain/todo';
import { normalizeTodo } from '../domain/todo';

/** Новый ключ задач: их сохраняет репозиторий, а не плагин Pinia. */
export const TODO_STORAGE_KEY = 'todo:lab10:tasks:v1';
/** Ключ лабы №9 (id стора Pinia = `todo`). */
export const LEGACY_TODO_STORAGE_KEY = 'todo';
/** Флаг переноса: после него старый ключ больше не читается. */
const MIGRATION_FLAG_KEY = 'todo:lab10:migrated:v1';

type TodosByUser = Record<string, Todo[]>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseJson(raw: string | null): unknown {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

function normalizeList(list: readonly unknown[], userId: string): Todo[] {
  return list
    .map((item, index) => normalizeTodo(item, { id: `${userId}-${index}`, userId }))
    .filter((todo): todo is Todo => todo !== null);
}

/** Формат нового ключа: «пользователь → задачи». */
function normalizeByUser(value: unknown): TodosByUser | null {
  if (!isRecord(value)) return null;

  const result: TodosByUser = {};
  for (const [userId, list] of Object.entries(value)) {
    if (!Array.isArray(list)) continue;
    result[userId] = normalizeList(list, userId);
  }
  return result;
}

/** Массив задач лабы №9: владелец берётся из `userId` самой задачи. */
function groupLegacyTasks(tasks: readonly unknown[]): TodosByUser {
  const result: TodosByUser = {};

  tasks.forEach((item, index) => {
    const ownerId =
      isRecord(item) && typeof item.userId === 'string' && item.userId
        ? item.userId
        : 'legacy-user';
    const todo = normalizeTodo(item, { id: `legacy-${index}`, userId: ownerId });
    if (!todo) return;

    (result[todo.userId] ??= []).push(todo);
  });

  return result;
}

function normalizeLegacy(value: unknown): TodosByUser | null {
  if (Array.isArray(value)) return groupLegacyTasks(value);
  if (!isRecord(value)) return null;

  // Формат pinia-plugin-persistedstate из лабы №9: { tasks: [...] }.
  if (Array.isArray(value.tasks)) return groupLegacyTasks(value.tasks);

  // Запасной вариант — данные уже сгруппированы по пользователям.
  return normalizeByUser(value);
}

function clone(todos: readonly Todo[]): Todo[] {
  return todos.map((todo) => ({ ...todo, tags: [...todo.tags] }));
}

export function createLocalStorageTodoRepository(): TodoRepository {
  function writeAll(data: TodosByUser): void {
    try {
      localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('todo: не удалось сохранить задачи в localStorage', error);
    }
  }

  function readAll(): TodosByUser {
    const current = normalizeByUser(parseJson(localStorage.getItem(TODO_STORAGE_KEY)));
    if (current) return current;

    // Перенос уже выполнялся — старые записи не читаем, иначе удалённые задачи вернулись бы.
    if (localStorage.getItem(MIGRATION_FLAG_KEY) === 'done') return {};

    const migrated =
      normalizeLegacy(parseJson(localStorage.getItem(LEGACY_TODO_STORAGE_KEY))) ?? {};

    writeAll(migrated);
    try {
      localStorage.setItem(MIGRATION_FLAG_KEY, 'done');
    } catch {
      // localStorage может быть недоступен — приложение продолжает работать в памяти страницы.
    }

    return migrated;
  }

  return {
    load(userId: string): Todo[] {
      return clone(readAll()[userId] ?? []);
    },

    save(userId: string, todos: readonly Todo[]): void {
      const all = readAll();
      all[userId] = clone(todos);
      writeAll(all);
    },
  };
}
