import { defineStore, acceptHMRUpdate } from 'pinia';
import type { Member } from 'src/Models';
import { ref } from 'vue';
export const useMemberStore = defineStore('member', () => {
  const members = ref<Member[]>([
    {
      id: 1,
      name: 'Alex',
      phone: '0980391234',
      point: 20,
      status: 'Active',
    },
    {
      id: 2,
      name: 'Ben',
      phone: '0882341245',
      point: 120,
      status: 'Active',
    },
    {
      id: 3,
      name: 'Eva',
      phone: '0932738491',
      point: 40,
      status: 'Active',
    },
    {
      id: 4,
      name: 'Ivy',
      phone: '0912345678',
      point: 35,
      status: 'Active',
    },
    {
      id: 5,
      name: 'Rose',
      phone: '0942345818',
      point: 72,
      status: 'Active',
    },
    {
      id: 6,
      name: 'Palm',
      phone: '0958290398',
      point: 72,
      status: 'Active',
    },
  ]);
  let lastUserId = 6;

  function addMember(m: Member) {
    members.value.push({ ...m, id: lastUserId++ });
  }

  function updateMember(m: Member) {
    const index = members.value.findIndex((item) => item.id === m.id);
    if (index !== -1) {
      members.value[index] = { ...m };
    }
  }

  function deleteMember(m: Member) {
    const index = members.value.findIndex((item) => item.id === m.id);
    if (index !== -1) {
      members.value.splice(index, 1);
    }
  }

  function getMemberByPhone(phone: string): Member | undefined {
    return members.value.find((item) => item.phone === phone);
  }

  return { members, addMember, updateMember, deleteMember, getMemberByPhone };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useMemberStore, import.meta.hot));
}
