import { defineStore } from 'pinia';
import { ref } from 'vue';
import { type Attendance } from 'src/Models';

export const useAttendanceStore = defineStore('attendance', () => {
  const attendanceList = ref<Attendance[]>([
    { userId: 1, date: '2026-01-12', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 2, date: '2026-01-12', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-13', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
  ]);

  function addMultiple(data: Attendance[]) {
    data.forEach((newItem) => {
      const index = attendanceList.value.findIndex(
        (existing) => existing.userId === newItem.userId && existing.date === newItem.date,
      );
      if (index > -1) {
        attendanceList.value[index] = newItem;
      } else {
        attendanceList.value.push(newItem);
      }
    });
  }

  function removeAttendance(userId: number, date: string) {
    attendanceList.value = attendanceList.value.filter(
      (item) => !(item.userId === userId && item.date === date),
    );
  }

  return { attendanceList, addMultiple, removeAttendance };
});
