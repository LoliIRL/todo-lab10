// stores/auth.ts
// Простой стор авторизации для связки с твоей лабой №9.
// Он хранит текущего пользователя в localStorage под отдельным ключом.

import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface User {
  id: string;
  username: string;
}

export const useAuthStore = defineStore('auth', () => {
  // Читаем пользователя из localStorage при старте
  const stored = localStorage.getItem('auth-user');
  const currentUser = ref<User | null>(stored ? JSON.parse(stored) : null);

  function login(username: string) {
    // Простая заглушка: id генерим на основе имени
    const user: User = { id: 'user-' + username, username };
    currentUser.value = user;
    localStorage.setItem('auth-user', JSON.stringify(user));
  }

  function logout() {
    currentUser.value = null;
    localStorage.removeItem('auth-user');
  }

  return { currentUser, login, logout };
});