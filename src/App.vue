<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import ThemeToggle from './components/ThemeToggle.vue';
import { useUserStore } from './stores/user';
import { useTodoStore } from './stores/todo';

const THEME_KEY = 'vue-todo-theme';
type Theme = 'light' | 'dark';

const userStore = useUserStore();
const todoStore = useTodoStore();
const router = useRouter();

const theme = ref<Theme>(localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light');

watch(
  theme,
  (value) => {
    document.documentElement.setAttribute('data-theme', value);
    localStorage.setItem(THEME_KEY, value);
  },
  { immediate: true },
);

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
}

function logout(): void {
  userStore.logout();
  todoStore.reset();
  router.push('/login');
}
</script>

<template>
  <header class="header">
    <div class="header-inner">
      <h1>📝 To-Do (Vue)</h1>

      <nav class="nav" aria-label="Основная навигация">
        <RouterLink to="/todos">Задачи</RouterLink>
        <RouterLink to="/about">О нас</RouterLink>

        <template v-if="userStore.currentUser">
          <span class="user-email">{{ userStore.currentUser.email }}</span>
          <button type="button" class="btn-primary" @click="logout">Выйти</button>
        </template>

        <template v-else>
          <RouterLink to="/login">Вход</RouterLink>
          <RouterLink to="/register">Регистрация</RouterLink>
        </template>

        <ThemeToggle :theme="theme" @toggle="toggleTheme" />
      </nav>
    </div>
  </header>

  <main class="main">
    <RouterView />
  </main>
</template>

<style scoped>
.header {
  background: var(--panel);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-inner {
  max-width: 800px;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

h1 {
  font-size: 1.5rem;
  color: var(--primary);
}

.nav {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.nav a {
  color: var(--text);
  text-decoration: none;
  font-weight: 500;
}

.nav a:hover {
  color: var(--primary);
}

.user-email {
  font-size: 0.9rem;
  color: var(--muted);
}

.btn-primary {
  background: var(--primary);
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
}

.btn-primary:hover {
  filter: brightness(1.1);
}

.main {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
</style>
