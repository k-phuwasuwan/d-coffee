<template>


  <!-- start box menu -->
  <div class="q-mb-lg bg-white q-pa-md rounded-borders shadow-1">
    <!-- start box  text user name , search bar , add button -->
    <div class="row items-center q-mb-md justify-between">
      <!-- start text user name -->
      <div class="col-12 col-md-5">
        <div class="text-h6 text-primary q-mb-xs">ตารางกะงาน</div>
        <div class="text-caption text-grey-7">จัดการตารางกะงานพนักงานในร้าน D-Coffee</div>

        <q-separator class="q-mb-md" /> <!-- ------------------------------------------ -->


      </div>
      <!-- end text user name  -->

    </div>

    <div class="row items-center q-gutter-sm q-mb-lg">
      <q-btn flat round icon="chevron_left" @click="prevMonth" />
      <div class="text-h6 text-capitalize">{{ currentMonthYear }}</div>
      <q-btn flat round icon="chevron_right" @click="nextMonth" />
      <q-space />
      <div class="row q-gutter-x-lg text-subtitle1 gt-xs">
        <div class="row items-center">
          <q-badge is-dot color="primary" class="q-mr-sm" style="width: 12px; height: 12px;" />
          <span class="text-weight-medium">กะเช้า (07:00 - 16:00 น.)</span>
        </div>

        <div class="row items-center">
          <q-badge is-dot color="orange" class="q-mr-sm" style="width: 12px; height: 12px;" />
          <span class="text-weight-medium">กะเย็น (15:00 - 22:00 น.)</span>
        </div>
      </div>
    </div>

    <!-- end box user name , search bar , add button -->
  </div>


  <div class="q-pa-md">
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
              <div class="ellipsis text-weight-medium">{{ getMemberName(shift.userId) }}
                <q-badge v-if="shift.ot > 0" color="white" text-color="black" size="xs" class="q-ml-xs text-bold">
                  OT {{ shift.ot }} ชม.
                </q-badge>
              </div>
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
          <!-- <q-btn icon="close" flat round dense v-close-popup /> -->
        </q-card-section>

        <q-card-section class="q-pt-md">
          <div class="text-subtitle1 text-weight-bold text-primary">
            {{ getMemberName(selectedShift?.userId ?? 0) }}
          </div>
          <div class="text-body2">วันที่: {{ selectedShift?.date }}</div>
          <div class="text-body2">ช่วงเวลา: {{ selectedShift?.shiftName }}</div>
          <div class="text-body2">เวลาทำงาน: {{ selectedShift?.startTime }}/{{ getBaseEndTime(selectedShift?.shiftName)
            }}
            น.
          </div>

          <div v-if="selectedShift && selectedShift.ot > 0" class="q-mt-md q-pa-sm bg-orange-1 rounded-borders">
            <div class="text-orange-10 text-weight-bold">OT เพิ่มเติม: {{ selectedShift.ot }} ชม.</div>
            <div class="text-h6 text-orange-10">สรุปเลิกงาน: {{ calculateFinalTime(selectedShift.shiftName,
              selectedShift.ot) }} น.</div>
          </div>
          <div v-else class="text-body2 q-mt-md text-grey">เลิกงานเวลาปกติ: {{ selectedShift?.endTime }} น.</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ปิดหน้าต่าง" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { date } from 'quasar';
import { useAttendanceStore } from 'src/stores/attendanceStore';
import { useUserStore } from 'src/stores/user-store';
import { type Attendance } from 'src/Models';

// const $q = useQuasar();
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

const getBaseEndTime = (shiftName: string | undefined) => {
  if (shiftName === 'กะเช้า') return '16:00';
  if (shiftName === 'กะเย็น') return '22:00';
  return '--:--';
};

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

const calculateFinalTime = (shiftName: string | undefined, ot: number) => {
  // 1. กำหนดเวลาเลิกงานพื้นฐานเป็นตัวเลข
  let baseHour = 0;
  if (shiftName === 'กะเช้า') baseHour = 16;
  else if (shiftName === 'กะเย็น') baseHour = 22;
  else return '--:--';

  // 2. นำเวลาพื้นฐาน + OT และใช้ % 24 เพื่อจัดการกรณีเกินเที่ยงคืน
  const finalHour = (baseHour + ot) % 24;

  // 3. จัดรูปแบบให้เป็น 01:00 หรือ 18:00
  return `${String(finalHour).padStart(2, '0')}:00`;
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

/*Med*/
.page-header {
  background: linear-gradient(180deg,
      #fffaf5,
      #f3e7d7);
  border-radius: 18px;
  /* padding: 18px 22px; */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 30px;
  font-weight: 700;
  color: #4b2e1f;
  letter-spacing: 0.3px;
}

.page-subtitle {
  font-size: 25px;
  color: #8a6d55;
  margin-top: 2px;
}
</style>
