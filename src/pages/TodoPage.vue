<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import AddTodoModal from '../components/AddTodoModal.vue';
import TodoList from '../components/TodoList.vue';
import type { TodoFormPayload } from '../components/todoForm';
import type { CreateTodoInput, UpdateTodoInput } from '../application/todoService';
import type { Todo } from '../domain/todo';
import { ANY_TAG, useTodoStore } from '../stores/todo';
import type { Tab } from '../stores/todo';
import { useUserStore } from '../stores/user';

const todoStore = useTodoStore();
const userStore = useUserStore();

const {
  tab,
  searchQuery,
  searchTag,
  showCompletedToday,
  showCompletedUpcoming,
  visibleTodos,
  allTags,
} = storeToRefs(todoStore);

const tabs: { id: Tab; label: string; empty: string }[] = [
  { id: 'search', label: 'Поиск', empty: 'Ничего не найдено' },
  { id: 'all', label: 'Все', empty: 'Задач пока нет' },
  { id: 'today', label: 'На сегодня', empty: 'На сегодня задач с дедлайном нет' },
  { id: 'upcoming', label: 'Грядущие', empty: 'На этой неделе задач с дедлайном нет' },
  { id: 'completed', label: 'Выполненные', empty: 'Выполненных задач нет' },
];

const emptyMessage = computed(() => tabs.find((item) => item.id === tab.value)?.empty ?? '');

const isModalOpen = ref(false);
const editingTodo = ref<Todo | null>(null);
const formErrors = ref<Record<string, string>>({});
const screenError = ref('');

onMounted(() => {
  if (userStore.currentUser) todoStore.load(userStore.currentUser.id);
});

watch(
  () => userStore.currentUser?.id,
  (userId) => {
    if (userId) todoStore.load(userId);
  },
);

function openCreate(): void {
  editingTodo.value = null;
  formErrors.value = {};
  isModalOpen.value = true;
}

function openEdit(todo: Todo): void {
  editingTodo.value = todo;
  formErrors.value = {};
  isModalOpen.value = true;
}

function closeModal(): void {
  isModalOpen.value = false;
  editingTodo.value = null;
  formErrors.value = {};
}

function save(payload: TodoFormPayload): void {
  if (editingTodo.value) {
    const input: UpdateTodoInput = { id: editingTodo.value.id, ...payload };
    const result = todoStore.update(input);
    if (!result.ok) {
      formErrors.value = result.errors;
      return;
    }
  } else {
    const input: CreateTodoInput = { ...payload };
    const result = todoStore.create(input);
    if (!result.ok) {
      formErrors.value = result.errors;
      return;
    }
  }

  closeModal();
}

function toggle(id: string): void {
  const result = todoStore.toggle(id);
  screenError.value = result.ok ? '' : Object.values(result.errors).join('; ');
}

function remove(id: string): void {
  const result = todoStore.remove(id);
  screenError.value = result.ok ? '' : Object.values(result.errors).join('; ');
}

/** Стрелки, Home и End переключают вкладки — список доступен с клавиатуры. */
function onTabKeydown(event: KeyboardEvent, index: number): void {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key)) return;

  event.preventDefault();

  let nextIndex = index;
  if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
  if (event.key === 'Home') nextIndex = 0;
  if (event.key === 'End') nextIndex = tabs.length - 1;

  tab.value = tabs[nextIndex].id;
  const buttons = (
    event.currentTarget as HTMLElement
  ).parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  buttons?.[nextIndex]?.focus();
}
</script>

<template>
  <div class="todo-page">
    <div class="toolbar">
      <h2>Мои задачи</h2>
      <button type="button" class="btn-primary" @click="openCreate">➕ Добавить задачу</button>
    </div>

    <div class="tabs" role="tablist" aria-label="Представления списка задач">
      <button
        v-for="(item, index) in tabs"
        :id="`tab-${item.id}`"
        :key="item.id"
        type="button"
        role="tab"
        :aria-selected="tab === item.id"
        :tabindex="tab === item.id ? 0 : -1"
        :class="{ active: tab === item.id }"
        @click="tab = item.id"
        @keydown="onTabKeydown($event, index)"
      >
        {{ item.label }}
      </button>
    </div>

    <div v-if="tab === 'search'" class="filters">
      <label class="field">
        <span class="field-label">Поиск по названию</span>
        <input v-model="searchQuery" type="search" class="input" placeholder="Найти задачу..." />
      </label>

      <label class="field">
        <span class="field-label">Метка</span>
        <select v-model="searchTag" class="input">
          <option :value="ANY_TAG">Все метки</option>
          <option v-for="tag in allTags" :key="tag" :value="tag">{{ tag }}</option>
        </select>
      </label>
    </div>

    <label v-if="tab === 'today'" class="checkbox-row">
      <input v-model="showCompletedToday" type="checkbox" />
      Показать выполненные
    </label>

    <label v-if="tab === 'upcoming'" class="checkbox-row">
      <input v-model="showCompletedUpcoming" type="checkbox" />
      Показать выполненные
    </label>

    <p v-if="screenError" class="error" role="alert">{{ screenError }}</p>

    <section
      role="tabpanel"
      :aria-labelledby="`tab-${tab}`"
      class="panel"
      tabindex="0"
      aria-live="polite"
    >
      <TodoList
        v-if="visibleTodos.length"
        :todos="visibleTodos"
        @toggle="toggle"
        @edit="openEdit"
        @remove="remove"
      />
      <p v-else class="empty">{{ emptyMessage }}</p>
    </section>

    <AddTodoModal
      :open="isModalOpen"
      :initial="editingTodo"
      :server-errors="formErrors"
      @close="closeModal"
      @save="save"
    />
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.toolbar h2 {
  font-size: 1.4rem;
  color: var(--text);
}

.btn-primary {
  background: var(--primary);
  color: #fff;
  padding: 0.55rem 1rem;
  border-radius: 8px;
  font-weight: 500;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.tabs button {
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--text);
  font-weight: 500;
}

.tabs button:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.tabs button.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1 1 12rem;
}

.field-label {
  font-size: 0.85rem;
  color: var(--muted);
}

.input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--panel);
  color: var(--text);
}

.checkbox-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.checkbox-row input {
  width: 1.1rem;
  height: 1.1rem;
  accent-color: var(--primary);
}

.panel {
  display: block;
}

.empty {
  color: var(--muted);
  font-style: italic;
  padding: 1.5rem 0;
  text-align: center;
}

.error {
  color: var(--danger);
  margin-bottom: 1rem;
}

@media (max-width: 480px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .tabs button {
    flex: 1 1 auto;
  }
}
</style>
