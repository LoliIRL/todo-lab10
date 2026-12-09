// infrastructure/memoryTodoRepository.ts
// Альтернативный адаптер: данные в Map. После перезагрузки исчезают.

import type { TodoRepository } from '../application/TodoRepository';
import type { Todo } from '../domain/todo';

export function createMemoryTodoRepository(): TodoRepository {
  const store = new Map<string, Todo[]>();

  return {
    load(userId: string): Todo[] {
      return [...(store.get(userId) ?? [])];
    },
    save(userId: string, todos: Todo[]): void {
      store.set(userId, [...todos]);
    },
  };
}