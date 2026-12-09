/**
 * Setup (composition root): единственное место, где выбирается конкретная
 * реализация хранилища. Сценарии и компоненты получают только контракт
 * `TodoRepository`, поэтому замена адаптера не требует правок в них.
 */

import { createTodoService } from '../application/todoService';
import { createLocalStorageTodoRepository } from '../infrastructure/localStorageTodoRepository';
// Альтернативный адаптер — хранение в памяти (данные исчезают после перезагрузки):
// import { createMemoryTodoRepository } from '../infrastructure/memoryTodoRepository';

const repository = createLocalStorageTodoRepository();
// const repository = createMemoryTodoRepository();

export const todoService = createTodoService({
  repository,
  // Браузерный API используется только здесь, на границе приложения.
  createId: () =>
    globalThis.crypto?.randomUUID?.() ??
    `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`,
});
