<script setup lang="ts">
import { useUserStore } from './stores/user';
import { useRouter } from 'vue-router';

const auth = useUserStore();
const router = useRouter();

function handleLogout() {
  auth.logout();
  router.push('/login');
}
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>To-Do App</h1>
      <nav v-if="auth.currentUser">
        <span>Привет, {{ auth.currentUser.username }}!</span>
        <router-link to="/todos">Задачи</router-link>
        <router-link to="/about">О проекте</router-link>
        <button @click="handleLogout">Выйти</button>
      </nav>
    </header>

    <main>
      <router-view />
    </main>
  </div>
</template>

<style>
body { font-family: system-ui, sans-serif; margin: 0; background: #f9fafb; }
.app { max-width: 800px; margin: 0 auto; padding: 24px; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #ddd; padding-bottom: 16px; }
.header nav { display: flex; gap: 16px; align-items: center; }
.header a { text-decoration: none; color: #4f46e5; }
.header button { background: none; border: none; color: #dc2626; cursor: pointer; font-size: 1rem; }
</style>