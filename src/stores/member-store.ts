import { defineStore, acceptHMRUpdate } from 'pinia';
import type { Member } from 'src/Models';
import { ref } from 'vue';
export const useMemberStore = defineStore('member', () => {
  const members = ref<Member[]>([
    {
      id: 1,
      name: 'โชกุน',
      phone: '0980391234',
      point: 20,
      register: '01-01-2025',
    },
    {
      id: 2,
      name: 'พี',
      phone: '0882341245',
      point: 120,
      register: '04-02-2025',
    },
    {
      id: 3,
      name: 'ไอซ์',
      phone: '0932738491',
      point: 40,
      register: '06-02-2025',
    },
    {
      id: 4,
      name: 'ข้าวปุ้น',
      phone: '0912345678',
      point: 35,
      register: '10-02-2025',
    },
    {
      id: 5,
      name: 'เม็ด',
      phone: '0942345818',
      point: 70,
      register: '03-03-2025',
    },
    {
      id: 6,
      name: 'เคน',
      phone: '0978292103',
      point: 130,
      register: '06-03-2025',
    },
    {
      id: 7,
      name: 'ปาล์ม',
      phone: '0958290398',
      point: 200,
      register: '19-03-2025',
    },
    {
      id: 8,
      name: 'ฟิลม์',
      phone: '0958135698',
      point: 158,
      register: '10-05-2025',
    },
    {
      id: 9,
      name: 'เค้ก',
      phone: '0951233308',
      point: 80,
      register: '11-05-2025',
    },
    {
      id: 10,
      name: 'ผักกาด',
      phone: '0983640183',
      point: 130,
      register: '05-06-2025',
    },
    {
      id: 11,
      name: 'ต้นข้าว',
      phone: '0562341234',
      point: 95,
      register: '08-06-2025',
    },
    {
      id: 12,
      name: 'แมว',
      phone: '0852341758',
      point: 90,
      register: '09-06-2025',
    },
    {
      id: 13,
      name: 'ไอวี่',
      phone: '0651833212',
      point: 160,
      register: '12-06-2025',
    },
    {
      id: 14,
      name: 'แอปเปิ้ล',
      phone: '0873940192',
      point: 150,
      register: '20-06-2025',
    },
    {
      id: 15,
      name: 'ส้ม',
      phone: '0970390293',
      point: 130,
      register: '25-07-2025',
    },
  ]);
  let lastUserId = 15;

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
