import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/IndexPage.vue') }],
  },
  {
    path: '/home_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/HomePage.vue') }],
  },
  {
    path: '/attendance_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/AttendancePage.vue') }],
  },
  {
    path: '/login_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/LoginPage.vue') }],
  },
  {
    path: '/member_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/MemberPage.vue') }],
  },
  {
    path: '/pos_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/PosPage.vue') }],
  },
  {
    path: '/product_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/ProductPage.vue') }],
  },
  {
    path: '/salary_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/SalaryPayMentPage.vue') }],
  },
  {
    path: '/stock_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/StockPage.vue') }],
  },
  {
    path: '/user_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/UserPage.vue') }],
  },
  {
    path: '/promotion_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/PromotionPage.vue') }],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
