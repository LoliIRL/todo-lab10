/**
 * Application: контракт хранилища задач.
 *
 * Сценарии знают только этот интерфейс и не зависят от того,
 * где именно лежат задачи — в localStorage, в памяти или на сервере.
 */

import type { Todo } from '../domain/todo';

export interface TodoRepository {
  /** Задачи конкретного пользователя. */
  load(userId: string): Todo[];
  /** Сохраняет полный список задач конкретного пользователя. */
  save(userId: string, todos: readonly Todo[]): void;
}
