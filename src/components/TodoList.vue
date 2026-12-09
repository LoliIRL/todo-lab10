<script setup lang="ts">
import type { Todo } from '../domain/todo';
import TodoItem from './TodoItem.vue';

defineProps<{ todos: Todo[] }>();
const emit = defineEmits<{
  toggle: [id: string];
  edit: [todo: Todo];
  remove: [id: string];
}>();
</script>

<template>
  <ul class="list">
    <TodoItem
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
      @toggle="emit('toggle', todo.id)"
      @edit="emit('edit', todo)"
      @remove="emit('remove', todo.id)"
    />
  </ul>
</template>

<style scoped>
.list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
</style>
