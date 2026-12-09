import { createRouter, createWebHistory } from 'vue-router';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/organizations' },
    { path: '/organizations', component: () => import('./pages/OrganizationsPage.vue'), meta: { title: 'Организации' } },
    { path: '/positions', component: () => import('./pages/PositionsPage.vue'), meta: { title: 'Должности' } },
  ],
});
