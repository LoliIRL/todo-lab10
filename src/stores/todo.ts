/**
 * Presentation: состояние интерфейса задач и вызовы сценариев.
 *
 * Стор не хранит задачи в localStorage (это делает репозиторий) и не содержит
 * правил сортировки/отбора — они живут в домене. Здесь только реактивное
 * состояние экрана: выбранная вкладка, строка поиска, метка, чекбоксы.
 */

import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { Todo } from '../domain/todo';
import {
  collectTags,
  filterTodos,
  sortTodos,
  todosDueThisWeek,
  todosDueToday,
} from '../domain/todoRules';
import type { CreateTodoInput, UpdateTodoInput } from '../application/todoService';
import { todoService } from '../setup/todo';

export type Tab = 'search' | 'all' | 'today' | 'upcoming' | 'completed';

/** Пустая строка означает «без ограничения по метке». */
export const ANY_TAG = '';

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([]);
  const currentUserId = ref('');

  const tab = ref<Tab>('all');
  const searchQuery = ref('');
  const searchTag = ref<string>(ANY_TAG);
  const showCompletedToday = ref(false);
  const showCompletedUpcoming = ref(false);

  function load(userId: string): void {
    currentUserId.value = userId;
    todos.value = todoService.load(userId);
  }

  function reset(): void {
    currentUserId.value = '';
    todos.value = [];
    searchQuery.value = '';
    searchTag.value = ANY_TAG;
  }

  function refresh(): void {
    todos.value = todoService.load(currentUserId.value);
  }

  function create(input: CreateTodoInput) {
    const result = todoService.create(currentUserId.value, input);
    if (result.ok) refresh();
    return result;
  }

  function update(input: UpdateTodoInput) {
    const result = todoService.update(currentUserId.value, input);
    if (result.ok) refresh();
    return result;
  }

  function toggle(id: string) {
    const result = todoService.toggle(currentUserId.value, id);
    if (result.ok) refresh();
    return result;
  }

  function remove(id: string) {
    const result = todoService.remove(currentUserId.value, id);
    if (result.ok) refresh();
    return result;
  }

  /** Задачи текущей вкладки. Текущая дата передаётся правилам аргументом. */
  const visibleTodos = computed<Todo[]>(() => {
    const now = new Date();
    let list: Todo[] = [];

    switch (tab.value) {
      case 'search':
        list = filterTodos(
          todos.value.filter((todo) => !todo.completed),
          searchQuery.value,
          searchTag.value,
        );
        break;

      case 'all':
        list = todos.value;
        break;

      case 'today':
        list = todosDueToday(todos.value, now);
        if (!showCompletedToday.value) list = list.filter((todo) => !todo.completed);
        break;

      case 'upcoming':
        list = todosDueThisWeek(todos.value, now);
        if (!showCompletedUpcoming.value) list = list.filter((todo) => !todo.completed);
        break;

      case 'completed':
        list = todos.value.filter((todo) => todo.completed);
        break;
    }

    return sortTodos(list);
  });

  /** Все метки текущего пользователя для выпадающего фильтра. */
  const allTags = computed<string[]>(() => collectTags(todos.value));

  return {
    todos,
    tab,
    searchQuery,
    searchTag,
    showCompletedToday,
    showCompletedUpcoming,
    visibleTodos,
    allTags,
    load,
    reset,
    create,
    update,
    toggle,
    remove,
  };
});
