import { defineStore, acceptHMRUpdate } from 'pinia';
import type { Member } from 'src/Models';
import { ref } from 'vue';
export const useMemberStore = defineStore('member', () => {
  const members = ref<Member[]>([
    {
      id: 1,
      name: 'โชกุน',
      gender: 'ชาย',
      phone: '0980391234',
      point: 20,
      register: '01-01-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 2,
      name: 'พี',
      gender: 'หญิง',
      phone: '0882341245',
      point: 120,
      register: '04-02-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 3,
      name: 'ไอซ์',
      gender: 'ชาย',
      phone: '0932738491',
      point: 40,
      register: '06-02-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 4,
      name: 'ข้าวปุ้น',
      gender: 'หญิง',
      phone: '0912345678',
      point: 35,
      register: '10-02-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 5,
      name: 'เม็ด',
      gender: 'ชาย',
      phone: '0942345818',
      point: 70,
      register: '03-03-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 6,
      name: 'เคน',
      gender: 'ชาย',
      phone: '0978292103',
      point: 130,
      register: '06-03-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 7,
      name: 'ปาล์ม',
      gender: 'ชาย',
      phone: '0958290398',
      point: 200,
      register: '19-03-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 8,
      name: 'ฟิลม์',
      gender: 'ชาย',
      phone: '0958135698',
      point: 158,
      register: '10-05-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 9,
      name: 'เค้ก',
      gender: 'หญิง',
      phone: '0951233308',
      point: 80,
      register: '11-05-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 9,
      name: 'ผักกาด',
      gender: 'หญิง',
      phone: '0983640183',
      point: 130,
      register: '05-06-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 10,
      name: 'ต้นข้าว',
      gender: 'หญิง',
      phone: '0958137284',
      point: 10,
      register: '15-06-2025',
      status: 'สิ้นสุดสมาชิก',
    },
  ]);
  let lastUserId = 10;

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
