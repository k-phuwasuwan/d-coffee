import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/FullScreen.vue'),
    children: [{ path: '', component: () => import('pages/LoginPage.vue') }],
    meta: { requiresAuth: false },
  },
  {
    path: '/home_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/HomePage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager', 'employee'] },
  },
  {
    path: '/attendance_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/AttendancePage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/attendance_manager_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/AttendanceManagerPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  // {
  //   path: '/login_page',
  //   component: () => import('layouts/FullScreen.vue'),
  //   children: [{ path: '', component: () => import('pages/LoginPage.vue') }],
  //   meta: { requiresAuth: false },
  // },
  {
    path: '/member_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/MemberPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/pos_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/PosPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager', 'employee'] },
  },
  // {
  //   path: '/pos_page_emp',
  //   component: () => import('layouts/FullScreen.vue'),
  //   children: [{ path: '', component: () => import('pages/PosPage.vue') }],
  //   meta: { requiresAuth: true },
  // },
  {
    path: '/product_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/ProductPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/salary_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/SalaryPayMentPage.vue') }],
    meta: { requiresAuth: true, roles: ['manager'] },
  },
  {
    path: '/stock_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/StockPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/user_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/UserPage.vue') }],
    meta: { requiresAuth: true, roles: ['manager'] },
  },
  {
    path: '/promotion_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/PromotionPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/checkStock_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/checkStockPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/receipt_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/ReceiptPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },
  {
    path: '/cash_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/CashPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager', 'employee'] },
  },
  {
    path: '/qr_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/QrPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager', 'employee'] },
  },
  {
    path: '/buy_page',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/BuyStockPage.vue') }],
    meta: { requiresAuth: true, roles: ['supervisor', 'manager'] },
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
