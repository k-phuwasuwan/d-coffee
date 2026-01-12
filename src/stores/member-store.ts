import { defineStore, acceptHMRUpdate } from 'pinia';
import type { Member } from 'src/Models';
import { ref } from 'vue';
export const useMemberStore = defineStore('member', () => {
  const members = ref<Member[]>([
    {
      id: 1,
      name: 'ณัฐพล เสาร์เพ็ง',
      gender: 'ชาย',
      phone: '0980391234',
      point: 20,
      register: '01-01-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 2,
      name: 'พีรพัฒน์ ภู่สำอางค์',
      gender: 'ชาย',
      phone: '0882341245',
      point: 120,
      register: '01-01-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 3,
      name: 'กันตวิชญ์ ภูวะสุวรรณ์',
      gender: 'ชาย',
      phone: '0932738491',
      point: 40,
      register: '01-01-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 4,
      name: 'นที บุญญานนท์',
      gender: 'ชาย',
      phone: '0912345678',
      point: 35,
      register: '01-01-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 5,
      name: 'ธนพล วัฒนสุข',
      gender: 'ชาย',
      phone: '0942345818',
      point: 72,
      register: '01-01-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 6,
      name: 'สิรภพ วิระวณิชย์ชัย',
      gender: 'ชาย',
      phone: '0958290398',
      point: 72,
      register: '01-01-2025',
      status: 'สิ้นสุดสมาชิก',
    },
    {
      id: 7,
      name: 'พงศ์พิเชษฐ์ มูลชาลี ',
      gender: 'ชาย',
      phone: '0958293213',
      point: 72,
      register: '01-01-2025',
      status: 'เป็นสมาชิก',
    },
    {
      id: 8,
      name: 'จิรวัฒน์ เลิศสันติคุปต์',
      gender: 'ชาย',
      phone: '0958135698',
      point: 72,
      register: '01-01-2025',
      status: 'สิ้นสุดสมาชิก',
    },
  ]);
  let lastUserId = 8;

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
