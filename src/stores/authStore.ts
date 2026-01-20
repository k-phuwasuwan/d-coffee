import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, ref } from 'vue';
import { useUserStore } from './user-store';
import { type User } from 'src/Models';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter();
  const $q = useQuasar();
  const isLogin = computed(() => {
    return user.value !== null;
  });
  const user = ref<User | null>(null);
  const userStore = useUserStore();

  function saveUserToStorage() {
    localStorage.setItem('user', JSON.stringify(user.value));
    $q.localStorage.setItem('user', user.value);
  }

  function loadUserFromStorage() {
    user.value = $q.localStorage.getItem('user');
  }

  function clearUserFromStorqge() {
    $q.localStorage.removeItem('user');
  }

  function login(email: string, password: string): boolean {
    const u = userStore.getUserByEmail(email);
    const e = userStore.getUserByName(email);
    if (u && u.password == password) {
      user.value = { ...u, password: '' };
      saveUserToStorage();
      return true;
    }

    if (e && e.password == password) {
      user.value = { ...e, password: '' };
      saveUserToStorage();
      return true;
    }

    return false;
  }

  async function logout() {
    await router.push({ path: '/' });
    clearUserFromStorqge();
    user.value = null;
  }

  loadUserFromStorage();
  return { login, isLogin, logout, user };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
