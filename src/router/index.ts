import { createRouter, createWebHashHistory } from 'vue-router';
import { useUserStore } from '../stores/user';
import LoginPage from '../pages/LoginPage.vue';
import RegisterPage from '../pages/RegisterPage.vue';
import TodoPage from '../pages/TodoPage.vue';
import AboutPage from '../pages/AboutPage.vue';

const router = createRouter({
  // Hash-история работает на GitHub Pages без настройки сервера.
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/todos' },
    { path: '/login', component: LoginPage },
    { path: '/register', component: RegisterPage },
    { path: '/todos', component: TodoPage, meta: { requiresAuth: true } },
    { path: '/about', component: AboutPage },
    { path: '/:pathMatch(.*)*', redirect: '/todos' },
  ],
});

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore();
  const isAuthenticated = Boolean(userStore.currentUser);

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  } else if ((to.path === '/login' || to.path === '/register') && isAuthenticated) {
    next('/todos');
  } else {
    next();
  }
});

export default router;
