import { defineStore, acceptHMRUpdate } from 'pinia';
import type { User } from 'src/Models';
import { ref } from 'vue';

export const useUserStore = defineStore('User', () => {
  const users = ref<User[]>([
    {
      id: 1,
      email: 'manager1@gmail.com',
      password: '1234',
      role: 'manager',
    },
    {
      id: 2,
      email: 'supervisor1@gmail.com',
      password: '1234',
      role: 'supervisor',
    },
    {
      id: 3,
      email: 'employee1@gmail.com',
      password: '1234',
      role: 'employee',
    },
    {
      id: 4,
      email: 'a',
      password: '1234',
      role: 'manager',
    },
    
  ]);

  let lastUserId = 4;
  function addUser(u: User) {
    users.value.push({ ...u, id: ++lastUserId });
  }

  function deleteUser(u: User) {
    const index = users.value.findIndex((item) => {
      return u.id === item.id;
    });
    users.value.splice(index, 1);
  }

  function updateUser(u: User) {
    const index = users.value.findIndex((item) => {
      return u.id === item.id;
    });
    users.value[index] = { ...u };
  }

  function getUserByEmail(email: string): User | undefined {
    return users.value.find((item) => item.email == email);
  }
  return { users, addUser, deleteUser, updateUser, getUserByEmail };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot));
}
