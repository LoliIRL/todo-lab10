import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface User {
  id: string;
  username: string;
}

export const useUserStore = defineStore('user', () => {
  const stored = localStorage.getItem('auth-user');
  const currentUser = ref<User | null>(stored ? JSON.parse(stored) : null);

  // Нижнее подчеркивание в начале переменной говорит TypeScript: "я знаю, что она не используется, не ругайся".
  function login(username: string, _password?: string) {
    const user: User = { id: 'user-' + username, username };
    currentUser.value = user;
    localStorage.setItem('auth-user', JSON.stringify(user));
  }

  function register(username: string, _password?: string) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (!users.includes(username)) {
      users.push(username);
      localStorage.setItem('users', JSON.stringify(users));
    }
    login(username); 
  }

  function logout() {
    currentUser.value = null;
    localStorage.removeItem('auth-user');
  }

  return { currentUser, login, register, logout };
});