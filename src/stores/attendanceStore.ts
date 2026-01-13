import { defineStore } from 'pinia';
import { ref } from 'vue';
import { type Attendance } from 'src/Models';

export const useAttendanceStore = defineStore('attendance', () => {
  const attendanceList = ref<Attendance[]>([
    { userId: 1, date: '2026-01-03', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-10', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-17', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-24', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-31', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-04', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-11', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-18', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-25', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 1, date: '2026-01-06', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-07', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-08', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-09', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-16', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-19', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-20', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-26', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-27', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-28', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 1, date: '2026-01-29', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-01', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-02', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-03', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-04', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-05', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-11', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-12', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-13', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-14', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-15', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-21', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-22', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-23', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-24', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-25', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-10', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-17', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-18', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-31', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 2, date: '2026-01-30', startTime: '15:00', endTime: '22:00', shiftName: 'กะเย็น' },
    { userId: 3, date: '2026-01-02', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-05', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-06', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-07', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-08', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-09', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-12', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-13', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-01', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-14', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-15', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-16', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-19', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-20', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-21', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-22', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-23', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-26', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-27', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-28', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-29', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
    { userId: 3, date: '2026-01-30', startTime: '07:00', endTime: '16:00', shiftName: 'กะเช้า' },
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
