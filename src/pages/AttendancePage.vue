<template>
  <q-page padding class="bg-page">

    <div class="q-mb-md q-pa-md page-header">
      <div class="row items-center justify-between">
        <div class="col-12 col-md-5">
          <div class="text-h5 text-weight-bold row items-center">
            <q-icon name="event_note" class="q-mr-md text-brown-8" />
            <div>
              จัดการกะงาน
              <div class="text-caption text-grey-7 text-weight-regular">จัดการตารางกะงานพนักงานร้าน D-Coffee</div>
            <div class="page-title">
              ตารางกะงาน
              <div class="page-description">จัดการตารางกะงานพนักงานร้าน D-Coffee</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <q-card class="shadow-2 q-mb-md calendar " >
      <!-- start  calendar title -->
      <q-card-section>
        <div class="row items-center justify-between q-gutter-y-sm">

          <div class="row items-center rounded-borders q-pa-xs" style="background-color:#6f4e37;color:white">
            <q-btn flat round color="white" icon="chevron_left" @click="prevMonth" />
            <div class="text-h6 text-capitalize text-white q-px-md text-weight-bold"
              style="min-width: 180px; text-align: center;">
              {{ currentMonthYear }}
            </div>
            <q-btn flat round color="white" icon="chevron_right" @click="nextMonth" />
          </div>

          <div class="row q-gutter-x-lg text-subtitle2 gt-xs">
            <div class="row items-center bg-orange-1 q-px-sm q-py-xs rounded-borders text-orange-9">
              <q-badge rounded color="orange-6" class="q-mr-sm shadow-1" />
              <span>กะเช้า (07:00 - 16:00)</span>
            </div>

            <div class="row items-center bg-light-blue-1 q-px-sm q-py-xs rounded-borders text-brown-9">
              <q-badge rounded color="light-blue-9" class="q-mr-sm shadow-1" />
              <span>กะเย็น (15:00 - 22:00)</span>
            </div>
          </div>
        </div>
      </q-card-section>
      <!-- end  calendar title -->

      <q-separator color="grey-3" />

      <q-card-section class="q-pa-md">
        <div class="calendar-grid">
          <div v-for="day in daysOfWeek" :key="day"
            class="text-center text-weight-bold q-pb-sm text-white rounded-borders q-py-xs" style="background-color:#6f4e37;color:white">
            {{ day }}
          </div>

          <!-- start day in calendar -->
          <div v-for="(dateObj, index) in calendarDays" :key="index"
            class="calendar-day relative-position transition-generic" :class="{
              'bg-grey-1 text-grey-5': !dateObj.currentMonth,
              'bg-white text-brown-9': dateObj.currentMonth
            }">
            <!-- end day in calendar -->

            <!-- start number to day -->
            <div class="row justify-end q-pa-xs">
              <div class="text-caption text-weight-bold q-pa-xs rounded-borders"
                :class="dateObj.isToday ? 'bg-orange-9 text-white shadow-1' : ''"
                style="min-width: 24px; text-align: center;">
                {{ dateObj.dayNumber }}
              </div>
            </div>
            <!-- end number to day -->

            <!-- start  -->
            <div class="q-gutter-y-xs q-px-xs scroll" style="max-height: 85px;">
              <div v-for="shift in getShiftsForDate(dateObj.fullDate)" :key="shift.userId + shift.date">
                <q-badge :color="getShiftColor(shift.shiftName)"
                  class="full-width cursor-pointer q-py-xs shadow-1 hover-scale" @click="openShiftDetail(shift)">
                  <div class="row items-center no-wrap full-width">
                    <q-icon :name="shift.shiftName === 'กะเช้า' ? 'wb_sunny' : 'dark_mode'" size="xs" class="q-mr-xs" />
                    <div class="ellipsis text-weight-medium col">{{ getMemberName(shift.userId) }}</div>
                    <q-badge v-if="shift.ot > 0" color="white" text-color="red-9" size="xs"
                      class="q-ml-xs text-bold shadow-sm">
                      +{{ shift.ot }}
                    </q-badge>
                  </div>
                </q-badge>
              </div>
            </div>
            <!-- end  -->
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-dialog v-model="showDialog" transition-show="scale" transition-hide="scale">
      <q-card style="min-width: 350px" class="rounded-borders" v-if="selectedShift">
        <q-card-section class="row items-center" style="background-color:#6f4e37;color:white">
          <div class="text-h6">รายละเอียดงาน</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup text-color="white" />
        </q-card-section>

        <q-card-section class="q-pt-md">
          <div class="text-h6 text-weight-bold text-brown-9 q-mb-xs row items-center">
            {{ getMemberName(selectedShift?.userId ?? 0) }}
          </div>

          <q-list dense>
            <q-item class="q-px-none">
              <q-item-section avatar><q-icon name="event" color="brown-5" /></q-item-section>
              <q-item-section>
                <q-item-label caption>วันที่</q-item-label>
                <q-item-label class="text-body1">{{ selectedShift?.date }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item class="q-px-none">
              <q-item-section avatar>
                <q-icon :name="selectedShift?.shiftName === 'กะเช้า' ? 'wb_sunny' : 'dark_mode'"
                  :color="selectedShift?.shiftName === 'กะเช้า' ? 'orange-5' : 'light-blue-9'" />
              </q-item-section>
              <q-item-section>
                <q-item-label caption>ช่วงเวลา</q-item-label>
                <q-item-label class="text-body1">{{ selectedShift?.shiftName }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item class="q-px-none">
              <q-item-section avatar><q-icon name="schedule" color="brown-5" /></q-item-section>
              <q-item-section>
                <q-item-label caption>เวลาทำงานปกติ</q-item-label>
                <q-item-label class="text-body1">
                  {{ selectedShift?.startTime }} - {{ getBaseEndTime(selectedShift?.shiftName) }} น.
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>

          <q-separator class="q-my-md" />

          <div v-if="selectedShift && selectedShift.ot > 0" class="q-pa-md bg-orange-1 rounded-borders border-orange">
            <div class="row items-center justify-between">
              <div class="text-orange-9 text-weight-bold">OT เพิ่มเติม</div>
              <div class="text-h6 text-orange-10">+{{ selectedShift.ot }} ชม.</div>
            </div>
            <div class="text-subtitle2 text-brown-8 q-mt-sm text-right">
              เลิกงานจริง: <span class="text-weight-bolder">{{ calculateFinalTime(selectedShift.shiftName,
                selectedShift.ot) }} น.</span>
            </div>
          </div>

          <div v-else class="text-center q-pa-sm bg-grey-2 rounded-borders text-grey-7">
            ไม่มีรายการ OT ในวันนี้
          </div>

        </q-card-section>

        <q-card-actions align="right" class="bg-grey-1">
          <q-btn flat label="ปิดหน้าต่าง" color="brown-8" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { date } from 'quasar';
import { useAttendanceStore } from 'src/stores/attendanceStore';
import { useUserStore } from 'src/stores/user-store';
import { type Attendance } from 'src/Models';

const attendanceStore = useAttendanceStore();
const userStore = useUserStore();

const currentDate = ref(new Date());
const showDialog = ref(false);
const selectedShift = ref<Attendance | null>(null);

const daysOfWeek = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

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
  return shiftName === 'กะเช้า' ? 'orange-6' : 'light-blue-9';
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

  let baseHour = 0;
  if (shiftName === 'กะเช้า') baseHour = 16;
  else if (shiftName === 'กะเย็น') baseHour = 22;
  else return '--:--';

  const finalHour = (baseHour + ot) % 24;

  return `${String(finalHour).padStart(2, '0')}:00`;
};

const nextMonth = () => { currentDate.value = date.addToDate(currentDate.value, { month: 1 }); };
const prevMonth = () => { currentDate.value = date.subtractFromDate(currentDate.value, { month: 1 }); };
</script>

<style scoped>

.bg-page {
  background-color: #e2cfac;
}

.page-header {
  background: #f8f1e7;
  border-radius: 16px;
  padding: 16px 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #4e342e;
}

.page-description {
  font-size: 14px;
  color: #7b5e57;
}

.calendar {
  margin-top: 16px;
  border-radius: 16px;
  background: #fffaf3;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background-color: #e0e0e0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.calendar-day {
  min-height: 120px;
  background-color: white;
  display: flex;
  flex-direction: column;
}

.hover-scale:hover {
  transform: scale(1.02);
}

.border-orange {
  border: 1px solid #ffcc80;
}
</style>