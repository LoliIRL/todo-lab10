// stores/todo.ts
// Pinia: реактивное состояние + вызовы сценариев.
// Важно: задачи НЕ персистятся через pinia-plugin-persistedstate — их хранит репозиторий.

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Todo, Priority } from '../domain/todo';
import { sortTodos, todosDueToday, todosDueThisWeek, filterTodos } from '../domain/todoRules';
import { todoService } from '../setup/todo';

export type Tab = 'search' | 'all' | 'today' | 'upcoming' | 'completed';

export const useTodoStore = defineStore('todo', () => {
  // Загруженные задачи текущего пользователя
  const todos = ref<Todo[]>([]);
  const currentUserId = ref<string>('');

  // UI-состояние
  const tab = ref<Tab>('all');
  const searchQuery = ref('');
  const searchTag = ref<string | undefined>(undefined);
  const showCompletedToday = ref(false);
  const showCompletedUpcoming = ref(false);

  function load(userId: string) {
    currentUserId.value = userId;
    todos.value = todoService.load(userId);
  }

  function create(input: { title: string; startDate?: string; dueDate?: string; priority?: Priority; tags?: string[] }) {
    const result = todoService.create(currentUserId.value, input);
    if (result.ok) todos.value = todoService.load(currentUserId.value);
    return result;
  }

  function update(input: { id: string; title?: string; startDate?: string | null; dueDate?: string | null; priority?: Priority; tags?: string[] }) {
    const result = todoService.update(currentUserId.value, input);
    if (result.ok) todos.value = todoService.load(currentUserId.value);
    return result;
  }

  function toggle(id: string) {
    const result = todoService.toggle(currentUserId.value, id);
    if (result.ok) todos.value = todoService.load(currentUserId.value);
    return result;
  }

  function remove(id: string) {
    const result = todoService.remove(currentUserId.value, id);
    if (result.ok) todos.value = todoService.load(currentUserId.value);
    return result;
  }

  // Список под текущую вкладку
  const visibleTodos = computed(() => {
    const now = new Date();
    let list: Todo[] = [];

    switch (tab.value) {
      case 'search':
        list = filterTodos(todos.value.filter((t) => !t.completed), searchQuery.value, searchTag.value);
        break;
      case 'all':
        list = [...todos.value];
        break;
      case 'today': {
        let today = todosDueToday(todos.value, now);
        if (!showCompletedToday.value) today = today.filter((t) => !t.completed);
        list = today;
        break;
      }
      case 'upcoming': {
        let week = todosDueThisWeek(todos.value, now);
        if (!showCompletedUpcoming.value) week = week.filter((t) => !t.completed);
        list = week;
        break;
      }
      case 'completed':
        list = todos.value.filter((t) => t.completed);
        break;
    }

    return sortTodos(list);
  });

  // Все метки текущего пользователя — для выпадающего фильтра
  const allTags = computed(() => {
    const set = new Set<string>();
    for (const t of todos.value) for (const tag of t.tags) set.add(tag);
    return [...set].sort();
  });

  return {
    todos, tab, searchQuery, searchTag, showCompletedToday, showCompletedUpcoming,
    visibleTodos, allTags,
    load, create, update, toggle, remove,
  };
});