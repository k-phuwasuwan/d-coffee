import { defineStore, acceptHMRUpdate } from 'pinia';
import type { User } from 'src/Models';
import { ref } from 'vue';

export const useUserStore = defineStore('User', () => {
  const filter = ref('');
  const filterByName = (rows: readonly User[], terms: string): readonly User[] => {
    if (!terms) return rows;

    return rows.filter((r) => r.name.toLowerCase().includes(terms.toLowerCase()));
  };
  const users = ref<User[]>([
    {
      id: 1,
      avatar: '/user01.png',
      name: 'Ice',
      email: 'manager1@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Manager',
      salary: 90000,
      status: 'Working',
    },
    {
      id: 2,
      avatar: '#',
      name: 'Pun',
      email: 'supervisor1@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Supervisor',
      salary: 50000,
      status: 'Working',
    },
    {
      id: 3,
      avatar: '#',
      name: 'Pee',
      email: 'employee1@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Employee',
      salary: 20000,
      status: 'Working',
    },
    {
      id: 4,
      avatar: '#',
      name: 'Med',
      email: 'supervisor2@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Supervisor',
      salary: 40000,
      status: 'Terminated',
    },
    {
      id: 5,
      avatar: '#',
      name: 'Palm',
      email: 'manager2@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Manager',
      salary: 80000,
      status: 'Terminated',
    },
    {
      id: 6,
      avatar: '#',
      name: 'Film',
      email: 'supervisor3@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Supervisor',
      salary: 60000,
      status: 'Terminated',
    },
    {
      id: 7,
      avatar: '#',
      name: 'Cho',
      email: 'employee2@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Employee',
      salary: 20000,
      status: 'Terminated',
    },
    {
      id: 8,
      avatar: '#',
      name: 'Ken',
      email: 'a',
      password: '1234',
      telephone: '1234567890',
      role: 'Employee',
      salary: 15000,
      status: 'Terminated',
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
  return { filter, filterByName, users, addUser, deleteUser, updateUser, getUserByEmail };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot));
}
