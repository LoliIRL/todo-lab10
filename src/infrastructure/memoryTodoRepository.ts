/**
 * Infrastructure: альтернативный адаптер — задачи живут в памяти.
 *
 * Тот же контракт `TodoRepository`, но данные не пишутся в localStorage
 * и исчезают после перезагрузки страницы. Используется как альтернатива
 * при проверке заменяемости хранилища.
 */

import type { TodoRepository } from '../application/TodoRepository';
import type { Todo } from '../domain/todo';

function clone(todos: readonly Todo[]): Todo[] {
  return todos.map((todo) => ({ ...todo, tags: [...todo.tags] }));
}

export function createMemoryTodoRepository(): TodoRepository {
  const store = new Map<string, Todo[]>();

  return {
    load(userId: string): Todo[] {
      return clone(store.get(userId) ?? []);
    },

    save(userId: string, todos: readonly Todo[]): void {
      store.set(userId, clone(todos));
    },
  };
}
