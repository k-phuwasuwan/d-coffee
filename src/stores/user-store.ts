import { defineStore, acceptHMRUpdate } from 'pinia';
import type { User } from 'src/Models';
import { computed, ref } from 'vue';

export const useUserStore = defineStore('User', () => {
  const filter = ref('');
  const filterByName = (rows: readonly User[], terms: string): readonly User[] => {
    if (!terms) return rows;

    return rows.filter((r) => r.name.toLowerCase().includes(terms.toLowerCase()));
  };
  const users = ref<User[]>([
    {
      id: 1,
      avatar: '/emp1.jpg',
      name: 'Ice',
      email: 'a',
      password: '1234',
      telephone: '1234567890',
      role: 'Manager',
      salary: 90000,
      status: 'Working',
    },
    {
      id: 2,
      avatar: '/emp2.jpg',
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
      avatar: '/emp3.jpg',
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
      avatar: '/emp4.jpg',
      name: 'Med',
      email: 'supervisor2@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Supervisor',
      salary: 40000,
      status: 'Lay off',
    },
    {
      id: 5,
      avatar: '/emp5.jpg',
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
      avatar: '/emp6.jpg',
      name: 'Film',
      email: 'supervisor3@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Supervisor',
      salary: 60000,
      status: 'Lay off',
    },
    {
      id: 7,
      avatar: '/emp7.jpg',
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
      avatar: '/emp8.jpg',
      name: 'Ken',
      email: 'employee2@gmail.com',
      password: '1234',
      telephone: '1234567890',
      role: 'Employee',
      salary: 15000,
      status: 'Terminated',
    },
  ]);

  const lastUserId = computed(() =>
    users.value.length
      ? Math.max(...users.value.map(u => u.id))
      : 0
  );

  function addUser(u: Omit<User, 'id'>) {
    const newId = lastUserId.value + 1;

    users.value.push({
      ...u,
      salary: Number(u.salary),
      id: newId,
    });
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

  function getUserByName(username: string): User | undefined {
    return users.value.find((item) => item.name == username);
  }


  return { filter, filterByName, users, addUser, deleteUser, updateUser, getUserByEmail, getUserByName };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot));
}
