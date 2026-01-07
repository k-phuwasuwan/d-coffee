import { defineRouter } from '#q-app/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import routes from './routes';
import { useAuthStore } from 'src/stores/authStore';

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach((to) => {
    const authStore = useAuthStore();
    const userRole = authStore.user?.role;
    if (to.meta.requiresAuth && !authStore.isLogin) {
      return {
        path: '/login_page',
        query: { redirect: to.fullPath },
      };
    }

    if (to.meta.roles) {
      const allowedRoles = to.meta.roles as string[];
      if (!userRole || !allowedRoles.includes(userRole)) {
        return {
          path: '/home_page',
          query: { redirect: to.fullPath },
        };
      }
    }
  });

  return Router;
});
