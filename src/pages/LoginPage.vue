<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';

const router = useRouter();
const userStore = useUserStore();

const email = ref('');
const password = ref('');
const error = ref('');

function handleLogin() {
  error.value = '';
  if (!email.value || !password.value) {
    error.value = 'Заполните все поля';
    return;
  }
  
  // Вызываем вход
    userStore.login(email.value);
  
  // Переходим на страницу задач
  router.push('/todos'); 
}
</script>

<template>
  <div class="auth-container">
    <h2>Вход</h2>
    
    <form @submit.prevent="handleLogin" class="auth-form">
      <label>
        Email
        <input v-model="email" type="email" required />
      </label>
      
      <label>
        Пароль
        <input v-model="password" type="password" required />
      </label>
      
      <button type="submit" class="btn">Войти</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
    
    <p class="link">
      Нет аккаунта? <router-link to="/register">Зарегистрироваться</router-link>
    </p>
  </div>
</template>

<style scoped>
.auth-container { max-width: 400px; margin: 40px auto; background: #fff; padding: 24px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
.auth-form { display: flex; flex-direction: column; gap: 16px; margin-top: 20px; }
.auth-form label { display: flex; flex-direction: column; gap: 8px; font-weight: 500; }
.auth-form input { padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-size: 1rem; }
.btn { padding: 12px; background: #4f46e5; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem; font-weight: 600; }
.btn:hover { background: #4338ca; }
.error { color: #dc2626; font-size: 0.9rem; text-align: center; }
.link { text-align: center; margin-top: 16px; font-size: 0.9rem; }
.link a { color: #4f46e5; text-decoration: none; }
</style>