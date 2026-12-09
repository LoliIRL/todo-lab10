<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { Todo } from '../domain/todo';
import { validateTodoInput } from '../domain/todo';
import { PRIORITY_OPTIONS } from './priorityLabels';
import type { TodoFormPayload } from './todoForm';

const props = defineProps<{
  open: boolean;
  initial?: Todo | null;
  /** Ошибки, которые вернул сценарий при сохранении. */
  serverErrors?: Record<string, string>;
}>();

const emit = defineEmits<{ close: []; save: [payload: TodoFormPayload] }>();

const title = ref('');
const startDate = ref('');
const dueDate = ref('');
const priority = ref(0);
const tags = ref('');
const localErrors = ref<Record<string, string>>({});
const titleInput = ref<HTMLInputElement | null>(null);

const isEditing = computed(() => Boolean(props.initial));

const errors = computed<Record<string, string>>(() => ({
  ...props.serverErrors,
  ...localErrors.value,
}));

function fillFrom(todo: Todo | null | undefined): void {
  title.value = todo?.title ?? '';
  startDate.value = todo?.startDate ?? '';
  dueDate.value = todo?.dueDate ?? '';
  priority.value = todo?.priority ?? 0;
  tags.value = todo?.tags.join(', ') ?? '';
  localErrors.value = {};
}

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    fillFrom(props.initial);
    await nextTick();
    titleInput.value?.focus();
  },
);

function submit(): void {
  const validation = validateTodoInput(
    {
      title: title.value,
      startDate: startDate.value || null,
      dueDate: dueDate.value || null,
      priority: priority.value,
      tags: tags.value,
    },
    { requireTitle: true },
  );

  if (!validation.ok) {
    localErrors.value = validation.errors;
    return;
  }

  localErrors.value = {};
  emit('save', {
    title: title.value.trim(),
    startDate: startDate.value || null,
    dueDate: dueDate.value || null,
    priority: priority.value,
    tags: tags.value,
  });
}

function close(): void {
  emit('close');
}
</script>

<template>
  <div v-if="open" class="modal-overlay" @click.self="close" @keydown.esc="close">
    <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="todo-modal-title">
      <h2 id="todo-modal-title">{{ isEditing ? 'Редактировать задачу' : 'Новая задача' }}</h2>

      <form class="form" @submit.prevent="submit">
        <label class="field">
          <span class="field-label">Название задачи</span>
          <input
            ref="titleInput"
            v-model="title"
            type="text"
            required
            class="input"
            :aria-invalid="Boolean(errors.title)"
            aria-describedby="title-error"
          />
        </label>
        <p v-if="errors.title" id="title-error" class="error">{{ errors.title }}</p>

        <details class="advanced" :open="isEditing">
          <summary>Даты, приоритет и метки</summary>

          <label class="field">
            <span class="field-label">Начало (необязательно)</span>
            <input
              v-model="startDate"
              type="datetime-local"
              class="input"
              :aria-invalid="Boolean(errors.startDate)"
              aria-describedby="start-error"
            />
          </label>
          <p v-if="errors.startDate" id="start-error" class="error">{{ errors.startDate }}</p>

          <label class="field">
            <span class="field-label">Дедлайн (необязательно)</span>
            <input
              v-model="dueDate"
              type="datetime-local"
              class="input"
              :aria-invalid="Boolean(errors.dueDate)"
              aria-describedby="due-error"
            />
          </label>
          <p v-if="errors.dueDate" id="due-error" class="error">{{ errors.dueDate }}</p>

          <label class="field">
            <span class="field-label">Приоритет</span>
            <select v-model.number="priority" class="input" aria-describedby="priority-error">
              <option v-for="option in PRIORITY_OPTIONS" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </label>
          <p v-if="errors.priority" id="priority-error" class="error">{{ errors.priority }}</p>

          <label class="field">
            <span class="field-label">Метки (через запятую)</span>
            <input
              v-model="tags"
              type="text"
              class="input"
              placeholder="работа, дом"
              aria-describedby="tags-hint"
            />
          </label>
          <p id="tags-hint" class="hint">Например: учёба, дом, срочно</p>
        </details>

        <p v-if="errors.general" class="error" role="alert">{{ errors.general }}</p>

        <div class="modal-actions">
          <button type="button" class="btn-secondary" @click="close">Отмена</button>
          <button type="submit" class="btn-primary">Сохранить</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 50;
}

.modal-content {
  background: var(--panel);
  color: var(--text);
  padding: 1.5rem;
  border-radius: 12px;
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  border: 1px solid var(--border);
}

h2 {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  color: var(--primary);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.9rem;
  font-weight: 500;
}

.input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text);
}

.input[aria-invalid='true'] {
  border-color: var(--danger);
}

.advanced {
  border: 1px dashed var(--border);
  border-radius: 8px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.advanced summary {
  cursor: pointer;
  font-weight: 500;
  color: var(--muted);
}

.error {
  color: var(--danger);
  font-size: 0.85rem;
}

.hint {
  color: var(--muted);
  font-size: 0.8rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.btn-primary {
  background: var(--primary);
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
}

.btn-secondary {
  background: var(--bg-alt);
  padding: 0.5rem 1rem;
  border-radius: 6px;
}
</style>
