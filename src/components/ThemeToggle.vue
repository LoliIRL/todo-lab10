<script setup lang="ts">
defineProps<{ theme: 'light' | 'dark' }>();
defineEmits<{ toggle: [] }>();
</script>

<template>
  <button
    type="button"
    class="theme-btn"
    :aria-label="theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'"
    :title="theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
    @click="$emit('toggle')"
  >
    <span aria-hidden="true">{{ theme === 'dark' ? '☀️' : '🌙' }}</span>
  </button>
</template>

<style scoped>
.theme-btn {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 8px;
  background: var(--bg-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.theme-btn:hover {
  background: var(--border);
}
</style>
