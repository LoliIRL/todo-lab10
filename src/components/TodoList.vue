<!-- components/TodoList.vue -->
<!-- Пример компонента: вкладки, фильтры, список. -->
<!-- Комментарии — для себя: что зачем. -->

<script setup lang="ts">
import { useTodoStore } from '../stores/todo';
import { storeToRefs } from 'pinia';
import type { Tab } from '../stores/todo';

const store = useTodoStore();
const {
  tab, searchQuery, searchTag, showCompletedToday, showCompletedUpcoming,
  visibleTodos, allTags,
} = storeToRefs(store);

// Подписи приоритета — текстовая подпись, чтобы смысл был понятен без цвета
const priorityLabel: Record<number, string> = {
  0: 'Низкий', 1: 'Средний', 2: 'Высокий', 3: 'Критический',
};

const tabs: { id: Tab; label: string }[] = [
  { id: 'search', label: 'Поиск' },
  { id: 'all', label: 'Все' },
  { id: 'today', label: 'На сегодня' },
  { id: 'upcoming', label: 'Грядущие' },
  { id: 'completed', label: 'Выполненные' },
];
</script>

<template>
  <div class="todo-list">
    <!-- Вкладки. role="tablist" — для доступности с клавиатуры -->
    <div class="tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.id"
        role="tab"
        :aria-selected="tab === t.id"
        :class="{ active: tab === t.id }"
        @click="tab = t.id"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Поиск + фильтр меток -->
    <div v-if="tab === 'search'" class="filters">
      <input v-model="searchQuery" type="search" placeholder="Поиск по названию" aria-label="Поиск по названию" />
      <select v-model="searchTag" aria-label="Фильтр по метке">
        <option :value="undefined">Все метки</option>
        <option v-for="tag in allTags" :key="tag" :value="tag">{{ tag }}</option>
      </select>
    </div>

    <!-- Чекбоксы для «На сегодня» и «Грядущие» -->
    <label v-if="tab === 'today'">
      <input v-model="showCompletedToday" type="checkbox" />
      Показать выполненные
    </label>
    <label v-if="tab === 'upcoming'">
      <input v-model="showCompletedUpcoming" type="checkbox" />
      Показать выполненные
    </label>

    <!-- Список -->
    <ul class="todos">
      <li v-for="todo in visibleTodos" :key="todo.id" :class="{ completed: todo.completed }">
        <input type="checkbox" :checked="todo.completed" @change="store.toggle(todo.id)" :aria-label="'Завершить ' + todo.title" />
        <span class="title">{{ todo.title }}</span>

        <!-- Приоритет: цвет + текст -->
        <span class="priority" :class="'priority-' + todo.priority">
          {{ priorityLabel[todo.priority] }}
        </span>

        <!-- Даты -->
        <span v-if="todo.startDate" class="date">начало: {{ new Date(todo.startDate).toLocaleString() }}</span>
        <span v-if="todo.dueDate" class="date">дедлайн: {{ new Date(todo.dueDate).toLocaleString() }}</span>

        <!-- Метки -->
        <span v-for="tag in todo.tags" :key="tag" class="tag">#{{ tag }}</span>

        <button @click="store.remove(todo.id)" aria-label="Удалить">✕</button>
      </li>
    </ul>

    <p v-if="visibleTodos.length === 0">Задач нет</p>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.tabs button { padding: 8px 16px; border: 1px solid #ccc; background: #fff; cursor: pointer; }
.tabs button.active { background: #333; color: #fff; }
.filters { display: flex; gap: 8px; margin-bottom: 12px; }
.todos { list-style: none; padding: 0; }
.todos li { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid #eee; flex-wrap: wrap; }
.todos li.completed .title { text-decoration: line-through; color: #999; }
.priority { padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; }
.priority-0 { background: #e5e7eb; }
.priority-1 { background: #bfdbfe; }
.priority-2 { background: #fde68a; }
.priority-3 { background: #fecaca; }
.tag { font-size: 0.8rem; color: #6366f1; }
.date { font-size: 0.8rem; color: #666; }
</style>