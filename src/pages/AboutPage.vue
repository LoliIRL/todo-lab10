<template>
  <div class="about">
    <h2>О приложении</h2>

    <p>
      To-Do List создан в рамках учебного проекта по Vue.js. Версия 4.0: правила работы с задачами
      отделены от интерфейса, а хранение вынесено за контракт <code>TodoRepository</code>.
    </p>

    <h3>Как устроено приложение</h3>
    <ul>
      <li><code>domain/</code> — модель задачи, проверки, сортировка и отбор по датам;</li>
      <li><code>application/</code> — контракт хранилища и сценарии работы с задачами;</li>
      <li><code>infrastructure/</code> — адаптеры хранения: localStorage и память;</li>
      <li><code>setup/</code> — единственное место, где выбирается адаптер;</li>
      <li>
        <code>stores/</code>, <code>components/</code>, <code>pages/</code> — интерфейс и Pinia.
      </li>
    </ul>

    <h3>Возможности</h3>
    <ul>
      <li>необязательные даты начала и дедлайна, проверка их порядка;</li>
      <li>приоритет от 0 до 3 с цветовой и текстовой индикацией;</li>
      <li>метки задач и фильтр по меткам;</li>
      <li>пять представлений списка: поиск, все, на сегодня, грядущие, выполненные.</li>
    </ul>

    <p><strong>Технологии:</strong> Vue 3, Vite, TypeScript, Pinia, Vue Router.</p>
  </div>
</template>

<style scoped>
.about {
  background: var(--panel);
  padding: 2rem;
  border-radius: 12px;
  border: 1px solid var(--border);
}

h2 {
  color: var(--primary);
  margin-bottom: 1rem;
}

h3 {
  margin: 1.25rem 0 0.5rem;
  font-size: 1.05rem;
}

p {
  margin-bottom: 1rem;
  line-height: 1.5;
}

ul {
  margin: 0 0 1rem 1.25rem;
  line-height: 1.6;
}

code {
  background: var(--bg-alt);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  font-size: 0.9em;
}
</style>
