<script setup lang="ts">
import type { Todo } from '../domain/todo';
import { PRIORITY_LABELS } from './priorityLabels';

const props = defineProps<{ todo: Todo }>();
const emit = defineEmits<{ toggle: []; edit: []; remove: [] }>();

const checkboxId = `todo-${props.todo.id}`;

function formatDate(value: string): string {
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <li class="task" :class="{ done: todo.completed }">
    <input
      :id="checkboxId"
      class="checkbox"
      type="checkbox"
      :checked="todo.completed"
      @change="emit('toggle')"
    />
    <label :for="checkboxId" class="title">{{ todo.title }}</label>

    <!-- Приоритет обозначен и цветом, и текстом. -->
    <span class="priority" :class="`priority-${todo.priority}`">
      {{ PRIORITY_LABELS[todo.priority] }}
    </span>

    <div class="meta">
      <span v-if="todo.startDate" class="date">начало: {{ formatDate(todo.startDate) }}</span>
      <span v-if="todo.dueDate" class="date">дедлайн: {{ formatDate(todo.dueDate) }}</span>
      <ul v-if="todo.tags.length" class="tags" aria-label="Метки задачи">
        <li v-for="tag in todo.tags" :key="tag" class="tag">#{{ tag }}</li>
      </ul>
    </div>

    <div class="actions">
      <button
        type="button"
        class="btn-icon"
        :aria-label="`Редактировать задачу «${todo.title}»`"
        @click="emit('edit')"
      >
        <span aria-hidden="true">✏️</span>
      </button>
      <button
        type="button"
        class="btn-icon danger"
        :aria-label="`Удалить задачу «${todo.title}»`"
        @click="emit('remove')"
      >
        <span aria-hidden="true">🗑️</span>
      </button>
    </div>
  </li>
</template>

<style scoped>
.task {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
  flex-wrap: wrap;
}

.task.done .title {
  text-decoration: line-through;
  color: var(--muted);
}

.checkbox {
  width: 1.2rem;
  height: 1.2rem;
  margin-top: 0.15rem;
  accent-color: var(--primary);
  cursor: pointer;
  flex-shrink: 0;
}

.title {
  flex: 1 1 12rem;
  cursor: pointer;
  word-break: break-word;
}

.priority {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  border: 1px solid transparent;
  white-space: nowrap;
}

.priority-0 {
  background: #e5e7eb;
  color: #374151;
  border-color: #d1d5db;
}

.priority-1 {
  background: #dbeafe;
  color: #1e40af;
  border-color: #bfdbfe;
}

.priority-2 {
  background: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}

.priority-3 {
  background: #fee2e2;
  color: #991b1b;
  border-color: #fecaca;
}

.meta {
  flex: 1 1 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
}

.date {
  font-size: 0.8rem;
  color: var(--muted);
}

.tags {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tag {
  font-size: 0.75rem;
  color: var(--primary);
  background: var(--bg-alt);
  border-radius: 999px;
  padding: 0.1rem 0.5rem;
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
}

.btn-icon {
  width: 2rem;
  height: 2rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-alt);
}

.btn-icon:hover {
  background: var(--border);
}

.btn-icon.danger:hover {
  color: var(--danger);
}
</style>
