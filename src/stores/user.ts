/**
 * Presentation: аккаунты пользователей.
 *
 * Логика авторизации осталась учебной, как в лабе №9: список пользователей и
 * текущая сессия. Состояние входа сохраняет pinia-plugin-persistedstate под
 * ключом `user` — тем же, что был в лабе №9, поэтому существующие аккаунты
 * и сессия продолжают работать.
 */

import { defineStore } from 'pinia';

export interface User {
  id: string;
  email: string;
  password: string;
}

interface UserState {
  users: User[];
  currentUser: User | null;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    users: [],
    currentUser: null,
  }),

  actions: {
    register(email: string, password: string): void {
      if (this.users.some((user) => user.email === email)) {
        throw new Error('Пользователь с таким email уже существует');
      }

      this.users.push({ id: Date.now().toString(), email, password });
    },

    login(email: string, password: string): void {
      const user = this.users.find((item) => item.email === email && item.password === password);
      if (!user) throw new Error('Неверный email или пароль');

      this.currentUser = user;
    },

    logout(): void {
      this.currentUser = null;
    },
  },

  // Ключ совпадает с лабораторной №9, поэтому аккаунты и вход не теряются.
  persist: { key: 'user' },
});
