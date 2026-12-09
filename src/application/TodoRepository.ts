// application/TodoRepository.ts
// Контракт, который видят сценарии.

import type { Todo } from '../domain/todo';

export interface TodoRepository {
  load(userId: string): Todo[];
  save(userId: string, todos: Todo[]): void;
}