<template>
  <div class="auth-container">
    <h2>Регистрация</h2>
    <form @submit.prevent="handleRegister" class="auth-form">
      <label>
        Email
        <input v-model="email" type="email" required />
      </label>
      <label>
        Пароль
        <input v-model="password" type="password" required />
      </label>
      <label>
        Подтвердите пароль
        <input v-model="confirmPassword" type="password" required />
      </label>
      
      <button type="submit" class="btn">Зарегистрироваться</button>
      <p v-if="error" class="error">{{ error }}</p>
      
      <p class="link">
        Уже есть аккаунт? <router-link to="/login">Войти</router-link>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';

const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const error = ref('');
const router = useRouter();
const userStore = useUserStore();

function handleRegister() {
  error.value = '';
  
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    error.value = 'Некорректный email';
    return;
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Пароли не совпадают';
    return;
  }

  try {
    // Вызываем регистрацию (второй аргумент не обязателен, но передадим)
    userStore.register(email.value, password.value);
    router.push('/login');
  } catch (e: any) {
    error.value = e.message || 'Ошибка регистрации';
  }
}
</script>

<style scoped>
.auth-container {
  max-width: 400px;
  margin: 40px auto;
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
h2 { margin-bottom: 20px; text-align: center; }
.auth-form { display: flex; flex-direction: column; gap: 16px; }
label { display: flex; flex-direction: column; gap: 8px; font-weight: 500; }
input { padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-size: 1rem; }
.btn { padding: 12px; background: #4f46e5; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem; font-weight: 600; }
.btn:hover { background: #4338ca; }
.error { color: #dc2626; font-size: 0.9rem; text-align: center; }
.link { text-align: center; margin-top: 16px; font-size: 0.9rem; }
.link a { color: #4f46e5; text-decoration: none; }
</style>