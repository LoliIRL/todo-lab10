<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useTodoStore } from '../stores/todo';
import { useUserStore } from '../stores/user';
import TodoList from '../components/TodoList.vue';

const store = useTodoStore();
const auth = useUserStore();

onMounted(() => {
  if (auth.currentUser) {
    store.load(auth.currentUser.id);
  }
});

const title = ref('');
const startDate = ref('');
const dueDate = ref('');
const priority = ref<0 | 1 | 2 | 3>(0);
const tagsInput = ref('');
const error = ref('');

function submit() {
  error.value = '';
  const result = store.create({
    title: title.value,
    startDate: startDate.value || undefined,
    dueDate: dueDate.value || undefined,
    priority: priority.value,
    tags: tagsInput.value.split(',').map((t) => t.trim()).filter(Boolean),
  });

  if (!result.ok) {
    error.value = Object.values(result.errors).join('; ');
    return;
  }

  title.value = '';
  startDate.value = '';
  dueDate.value = '';
  priority.value = 0;
  tagsInput.value = '';
}
</script>

<template>
  <div>
    <h2>Мои задачи</h2>

    <form class="create-form" @submit.prevent="submit">
      <input v-model="title" placeholder="Название задачи" required />
      <details>
        <summary>Расширенные настройки</summary>
        <label>Начало <input v-model="startDate" type="datetime-local" /></label>
        <label>Дедлайн <input v-model="dueDate" type="datetime-local" /></label>
        <label>Приоритет
          <select v-model.number="priority">
            <option :value="0">0 — низкий</option>
            <option :value="1">1 — обычный</option>
            <option :value="2">2 — высокий</option>
            <option :value="3">3 — критический</option>
          </select>
        </label>
        <label>Метки (через запятую) <input v-model="tagsInput" /></label>
      </details>
      <button type="submit">Добавить</button>
      <p v-if="error" style="color: red">{{ error }}</p>
    </form>

    <TodoList />
  </div>
</template>

<style scoped>
.create-form { background: #fff; padding: 16px; border-radius: 8px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 8px; }
.create-form details { display: flex; flex-direction: column; gap: 8px; }
.create-form label { display: flex; flex-direction: column; gap: 4px; font-size: 0.9rem; }
.create-form input, .create-form select, .create-form button { padding: 8px; font: inherit; }
.create-form button { cursor: pointer; background: #4f46e5; color: #fff; border: none; border-radius: 6px; }
</style>