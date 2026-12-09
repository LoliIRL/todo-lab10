// setup/todo.ts
// Единственное место, где выбирается адаптер.
// Чтобы переключиться на память — поменяй одну строчку.

import { createLocalStorageTodoRepository } from '../infrastructure/localStorageTodoRepository';
// import { createMemoryTodoRepository } from '../infrastructure/memoryTodoRepository';
import { createTodoService } from '../application/todoService';

const repository = createLocalStorageTodoRepository();
// const repository = createMemoryTodoRepository(); // альтернатива для проверки

export const todoService = createTodoService(repository);