<template>
  <div class="q-pa-md">
    <div class="row items-center q-gutter-sm q-mb-lg">
      <q-btn flat round icon="chevron_left" @click="prevMonth" />
      <div class="text-h6 text-capitalize">{{ currentMonthYear }}</div>
      <q-btn flat round icon="chevron_right" @click="nextMonth" />
      <q-space />
      <div class="row q-gutter-x-md text-caption gt-xs">
        <div class="row items-center"><q-badge is-dot color="primary" class="q-mr-xs" /> กะเช้า</div>
        <div class="row items-center"><q-badge is-dot color="orange" class="q-mr-xs" /> กะเย็น</div>
      </div>
    </div>

    <div class="calendar-grid">
      <div v-for="day in daysOfWeek" :key="day" class="text-center text-weight-bold q-pb-sm text-grey-7">
        {{ day }}
      </div>

      <q-card flat bordered v-for="(dateObj, index) in calendarDays" :key="index" class="calendar-day"
        :class="{ 'bg-grey-2': !dateObj.currentMonth }">
        <div class="q-pa-xs text-right text-caption"
          :class="dateObj.isToday ? 'text-blue text-weight-bolder' : 'text-grey-7'">
          {{ dateObj.dayNumber }}
        </div>

        <div class="q-gutter-y-xs q-pa-xs">
          <div v-for="shift in getShiftsForDate(dateObj.fullDate)" :key="shift.userId + shift.date">
            <q-badge :color="getShiftColor(shift.shiftName)" class="full-width cursor-pointer q-py-xs"
              @click="openShiftDetail(shift)">
              <div class="ellipsis text-weight-medium">{{ getMemberName(shift.userId) }}</div>
            </q-badge>
          </div>
        </div>
      </q-card>
    </div>

    <q-dialog v-model="showDialog">
      <q-card style="min-width: 300px" v-if="selectedShift">
        <q-card-section class="bg-primary text-white row items-center">
          <div class="text-h6">รายละเอียดการทำงาน</div>
          <q-space />
          <q-btn icon="delete" flat round color="white" @click="confirmDelete" />
        </q-card-section>

        <q-card-section class="q-pt-md">
          <div class="text-subtitle1 text-weight-bold">{{ getMemberName(selectedShift.userId) }}</div>
          <div class="text-body2">วันที่: {{ selectedShift.date }}</div>
          <div class="text-body2">กะ: {{ selectedShift.shiftName }}</div>
          <div class="text-body2">เวลา: {{ selectedShift.startTime }} - {{ selectedShift.endTime }}</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ปิด" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { date, useQuasar } from 'quasar';
import { useAttendanceStore } from 'src/stores/attendanceStore';
import { useUserStore } from 'src/stores/user-store';
import { type Attendance } from 'src/Models';

const $q = useQuasar();
const attendanceStore = useAttendanceStore();
const userStore = useUserStore();

const currentDate = ref(new Date());
const showDialog = ref(false);
const selectedShift = ref<Attendance | null>(null);

const daysOfWeek = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

// ดึงชื่อพนักงานจาก UserStore
const getMemberName = (userId: number) => {
  return userStore.users.find(u => u.id === userId)?.name || 'Unknown';
};

// Filter ข้อมูลจาก Store ตามวันที่ในปฏิทิน
const getShiftsForDate = (dayStr: string) => {
  return attendanceStore.attendanceList.filter(s => s.date === dayStr);
};

const getShiftColor = (shiftName: string) => {
  return shiftName === 'กะเช้า' ? 'primary' : 'orange';
};

const currentMonthYear = computed(() => date.formatDate(currentDate.value, 'MMMM YYYY'));

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const startDay = date.subtractFromDate(firstDayOfMonth, { days: firstDayOfMonth.getDay() });

  const days = [];
  let currentPos = startDay;

  for (let i = 0; i < 42; i++) {
    days.push({
      dayNumber: currentPos.getDate(),
      fullDate: date.formatDate(currentPos, 'YYYY-MM-DD'),
      currentMonth: currentPos.getMonth() === month,
      isToday: date.isSameDate(currentPos, new Date(), 'day')
    });
    currentPos = date.addToDate(currentPos, { days: 1 });
  }
  return days;
});

const openShiftDetail = (shift: Attendance) => {
  selectedShift.value = shift;
  showDialog.value = true;
};

const confirmDelete = () => {
  if (!selectedShift.value) return;
  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `คุณต้องการลบตารางงานของ ${getMemberName(selectedShift.value.userId)} หรือไม่?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    attendanceStore.removeAttendance(selectedShift.value!.userId, selectedShift.value!.date);
    showDialog.value = false;
  });
};

const nextMonth = () => { currentDate.value = date.addToDate(currentDate.value, { month: 1 }); };
const prevMonth = () => { currentDate.value = date.subtractFromDate(currentDate.value, { month: 1 }); };
</script>

<style scoped>
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.calendar-day {
  min-height: 120px;
}
</style>
