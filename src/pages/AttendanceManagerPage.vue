<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div>
        <div class="page-title">จัดการกะงาน</div>
        <div class="page-subtitle">จัดการกะงานพนักงาน</div>
      </div>
      <q-space />
      <q-card class="table-card">
        <q-card-section class="q-pa-none table-wrapper">
          <q-table :columns="columns" :rows="userStore.users" row-key="id" class="coffee-table">
            <template v-slot:body-cell-status="{ row }">
              <q-td align="center" class="q-gutter-x-sm">
                <q-badge :color="row.status === 'Working' ? 'positive' : 'grey-7'"
                  class="q-px-md q-py-xs text-weight-bold">
                  {{ row.status }}
                </q-badge>
              </q-td>
            </template>
            <template v-slot:body-cell-operation="{ row }">
              <q-td align="center" class="q-gutter-x-sm">
                <q-btn flat round color="primary" icon="edit_calendar" @click="edit(row)">
                  <q-tooltip>จัดตารางงานปกติ</q-tooltip>
                </q-btn>

                <q-btn flat round color="orange-9" icon="more_time" @click="openOTDialog(row)">
                  <q-tooltip>เพิ่มโอที (OT)</q-tooltip>
                </q-btn>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </q-card>
  </q-page>
  <!------------dialog-------------- -->
  <q-dialog v-model="dialog" persistent>
    <q-card style="min-width: 650px">
      <q-card-section class="bg-primary text-white row items-center">
        <div class="text-h6">จัดตารางงานรายเดือน: {{ name }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-7">
            <div class="text-subtitle2 q-mb-xs text-grey-8">เลือกวันที่ทำงาน</div>
            <q-date :model-value="highlightedDates"
              @update:model-value="(val, reason, details) => handleDateClick(reason, details)" multiple
              mask="YYYY-MM-DD" minimal flat bordered :events="existingDates" event-color="teal" class="full-width" />
          </div>

          <div class="col-12 col-md-5">
            <div class="text-subtitle2 q-mb-sm text-grey-8">1. เลือกกะที่จะลง</div>
            <q-list bordered separator class="rounded-borders">
              <q-item tag="label" v-ripple :class="{ 'bg-orange-1': selectedShift === 'morning' }">
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="morning" color="orange" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>กะเช้า</q-item-label>
                  <q-item-label caption>07:00 - 16:00</q-item-label>
                </q-item-section>
              </q-item>

              <q-item tag="label" v-ripple :class="{ 'bg-indigo-1': selectedShift === 'evening' }">
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="evening" color="indigo" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>กะเย็น</q-item-label>
                  <q-item-label caption>15:00 - 22:00</q-item-label>
                </q-item-section>
              </q-item>


            </q-list>

            <div class="q-mt-md">
              <div class="text-subtitle2 q-mb-xs text-grey-8">2. ตรวจสอบรายการที่เลือก:</div>
              <q-scroll-area style="height: 200px;" class="bg-grey-1 rounded-borders q-pa-sm shadow-1">
                <div v-if="selectedSelections.length === 0" class="text-center text-grey q-pa-md">
                  ยังไม่ได้เลือกวันในปฏิทิน
                </div>
                <q-list dense separator v-else>
                  <q-item v-for="item in sortedSelections" :key="item.date">
                    <q-item-section>
                      <q-item-label class="text-weight-bold text-caption">{{ item.date }}</q-item-label>
                      <q-item-label caption v-if="getOldShiftDetail(item.date)" class="text-teal">
                        เดิม: {{ getOldShiftDetail(item.date) }}
                      </q-item-label>
                    </q-item-section>
                    <q-item-section side>
                      <q-badge :color="item.shift === 'morning' ? 'orange' : 'indigo'">
                        {{ item.shift === 'morning' ? 'กะเช้า' : 'กะเย็น' }}
                        <span v-if="daycount > 0"> (+OT {{ daycount }} ชม.)</span>
                      </q-badge>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-scroll-area>

              <div class="bg-blue-grey-1 text-blue-grey-9 q-pa-sm text-center rounded-borders q-mt-sm text-weight-bold">
                เลือกทั้งหมด {{ selectedSelections.length }} วัน
              </div>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="ยกเลิก" color="grey-7" v-close-popup />
        <q-space />
        <q-btn outline label="ลบตารางงานที่เลือก" color="negative" icon="delete"
          :disable="selectedSelections.length === 0" @click="deleteMonthlyAttendance" />
        <q-btn unelevated label="บันทึกตารางงาน" color="primary" icon="save" :disable="selectedSelections.length === 0"
          @click="executeSave" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <!-- -----------------dialog OT-------------->

  <q-dialog v-model="otDialog" persistent>
    <q-card style="min-width: 400px">
      <q-card-section class="bg-orange-9 text-white row items-center">
        <div class="text-h6">เพิ่มโอที (OT): {{ name }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pa-md">
        <div class="text-subtitle2 q-mb-sm text-grey-8">
          <q-icon name="info" color="orange-9" /> เลือกได้เฉพาะวันที่มีตารางงานปกติ
        </div>

        <q-date v-model="otDate" mask="YYYY-MM-DD" minimal flat bordered :events="existingDates" event-color="orange-9"
          :options="isInExistingDates" class="full-width" />

        <div class="q-mt-md q-pa-sm rounded-borders shadow-1 transition-all"
          :class="otDate ? 'bg-orange-1 border-orange' : 'bg-grey-2'" style="border: 1px solid transparent">
          <div v-if="otDate" class="row items-center">
            <q-icon name="event_available" color="orange-9" size="sm" class="q-mr-sm" />
            <div>
              <div class="text-weight-bold text-orange-9">วันที่เลือก: {{ otDate }}</div>
              <div class="text-caption text-grey-9">ตารางงานหลัก: {{ getOldShiftDetail(otDate) }}</div>
            </div>
          </div>
          <div v-else class="text-center text-grey-7 italic q-pa-xs">
            กรุณาคลิกเลือกวันที่มี "จุดสีส้ม" บนปฏิทิน
          </div>
        </div>

        <q-separator class="q-my-md" />

        <div class="row items-center justify-between">
          <div class="text-subtitle1 text-weight-bold">ชั่วโมง OT (0-4 ชม.)</div>
          <div class="row items-center q-gutter-x-md">
            <q-btn outline round size="sm" color="brown-5" icon="remove" @click="decreaseCount"
              :disable="daycount <= 0" />
            <div class="text-h5 text-weight-bold">{{ daycount }}</div>
            <q-btn outline round size="sm" color="brown-5" icon="add" @click="increaseCount" :disable="daycount >= 4" />
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="ยกเลิก" color="grey" v-close-popup />
        <q-btn unelevated color="orange-9" label="บันทึกโอที" icon="save" @click="saveOnlyOT" :disable="!otDate" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import type { User } from 'src/Models';
import { type Attendance } from 'src/Models';
import { computed, ref } from 'vue';
import { useQuasar, type QTableColumn } from 'quasar';
import { useUserStore } from 'src/stores/user-store';
import { useAttendanceStore } from 'src/stores/attendanceStore';

const userStore = useUserStore();
const attendanceStore = useAttendanceStore();
const $q = useQuasar();
const dialog = ref(false);
const id = ref(0);
const name = ref('');
const selectedShift = ref<'morning' | 'evening'>('morning');

interface QDateDetails {
  year: number;
  month: number;
  day: number;
  from?: { year: number; month: number; day: number } | undefined;
  to?: { year: number; month: number; day: number } | undefined;
}

interface Selection {
  date: string;
  shift: 'morning' | 'evening';
}
const selectedSelections = ref<Selection[]>([]);

const columns: QTableColumn[] = [
  { name: 'name', label: 'ชื่อพนักงาน', field: 'name', align: 'left', sortable: true },
  { name: 'telephone', label: 'เบอร์โทรศัพท์', field: 'telephone', align: 'center' },
  { name: 'role', label: 'ตำแหน่ง', field: 'role', align: 'center' },
  { name: 'status', label: 'สถานะ', field: 'status', align: 'center' },
  { name: 'operation', label: 'ตารางงาน / OT', field: 'operation', align: 'center' }
];

const SHIFT_DETAILS = {
  morning: { label: 'กะเช้า', start: '07:00', end: '16:00' },
  evening: { label: 'กะเย็น', start: '15:00', end: '22:00' }
};

const highlightedDates = computed(() => selectedSelections.value.map(s => s.date));

const sortedSelections = computed(() => {
  return [...selectedSelections.value].sort((a, b) => a.date.localeCompare(b.date));
});

const existingDates = computed(() => {
  return attendanceStore.attendanceList
    .filter(a => a.userId === id.value)
    .map(a => a.date);
});

const getOldShiftDetail = (date: string) => {
  const found = attendanceStore.attendanceList.find(a => a.userId === id.value && a.date === date);
  return found ? found.shiftName : null;
};

function handleDateClick(reason: string, details: QDateDetails) {
  const formattedDate = `${details.year}-${String(details.month).padStart(2, '0')}-${String(details.day).padStart(2, '0')}`;
  if (reason === 'add-day') {
    selectedSelections.value.push({
      date: formattedDate,
      shift: selectedShift.value
    });
  } else if (reason === 'remove-day') {
    selectedSelections.value = selectedSelections.value.filter(s => s.date !== formattedDate);
  }
}

function edit(row: User) {
  id.value = row.id;
  name.value = row.name;
  selectedShift.value = 'morning';

  if (row.status === 'Terminated' || row.status === 'Lay off') {
    $q.notify({
      message: 'พนักงาน ' + row.name + ' สถานะไม่ปกติ (ต้องเป็น Working)'
      , color: 'negative'
      , position: 'top'
    })
    return;
  }

  const userAttendance = attendanceStore.attendanceList.filter(a => a.userId === row.id);
  selectedSelections.value = userAttendance.map(a => ({
    date: a.date,
    shift: a.shiftName === 'กะเย็น' ? 'evening' : 'morning'
  }));

  dialog.value = true;
  daycount.value = 0;
  dialog.value = true;
}

function executeSave() {
  const attendanceData: Attendance[] = selectedSelections.value.map(item => {
    const shiftInfo = SHIFT_DETAILS[item.shift];
    return {
      userId: id.value,
      date: item.date,
      startTime: shiftInfo.start,
      endTime: shiftInfo.end,
      shiftName: shiftInfo.label,
      ot: 0
    };
  });
  attendanceStore.addMultiple(attendanceData);
  $q.notify({ message: 'จัดตารางงานปกติเรียบร้อย', color: 'primary' });
  dialog.value = false;
}

function deleteMonthlyAttendance() {
  if (selectedSelections.value.length === 0) return;

  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `คุณต้องการลบตารางงานของ ${name.value} ตามจำนวนวันที่เลือกไว้ (${selectedSelections.value.length} วัน) ใช่หรือไม่?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    selectedSelections.value.forEach(item => {
      attendanceStore.removeAttendance(id.value, item.date);
    });

    $q.notify({
      message: `ลบข้อมูลเรียบร้อยแล้ว`,
      color: 'negative',
      icon: 'delete'
    });

    selectedSelections.value = [];
    dialog.value = false;
  });
}

const daycount = ref(0);


// ------------funtion OT--------------

const otDialog = ref(false);
const otDate = ref('');

function isInExistingDates(date: string) {
  const formattedDate = date.replace(/\//g, '-');
  return existingDates.value.includes(formattedDate);
}

function openOTDialog(row: User) {
  if (row.status !== 'Working') {
    $q.notify({ message: `พนักงาน ${row.name} สถานะไม่ปกติ (ต้องเป็น Working)`, color: 'negative', position: 'top' });
    return;
  }
  id.value = row.id;
  name.value = row.name;
  daycount.value = 0;
  otDate.value = '';
  otDialog.value = true;
}

function saveOnlyOT() {
  if (!otDate.value) return;
  if (daycount.value === 0) {
    $q.notify({ message: 'กรุณาเลือกจำนวนชั่วโมง OT (0-4 ชม.)', color: 'negative', position: 'top' });
    return;
  }

  const existingRecord = attendanceStore.attendanceList.find(
    a => a.userId === id.value && a.date === otDate.value
  );

  if (!existingRecord) {
    $q.notify({ message: 'ไม่พบตารางงานหลักในวันที่เลือก', color: 'negative' });
    return;
  }

  const baseEndHour = existingRecord.shiftName === 'กะเช้า' ? 16 : 22;
  const newHour = (baseEndHour + daycount.value) % 24;
  const finalEndTime = `${String(newHour).padStart(2, '0')}:00`;

  const updatedData: Attendance = {
    ...existingRecord,
    ot: daycount.value,
    endTime: finalEndTime
  };

  attendanceStore.addMultiple([updatedData]);

  $q.notify({
    message: `เพิ่ม OT ให้คุณ ${name.value} เรียบร้อยแล้ว`,
    caption: `เลิกงานจริงเวลา ${finalEndTime} น.`,
    color: 'orange-9',
    icon: 'more_time',
    position: 'top'
  });

  otDialog.value = false;
}

function increaseCount() {
  if (daycount.value < 4) daycount.value++;
}
function decreaseCount() {
  if (daycount.value > 0) daycount.value--;
}
</script>


<style scoped>
/*Med*/
.page-header {
  background: linear-gradient(180deg,
      #fffaf5,
      #f3e7d7);
  border-radius: 18px;
  padding: 18px 22px;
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

.table-card {
  border-radius: 18px;
  overflow: hidden;
  background: #fffdf9;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.08);
}

.table-wrapper {
  border-radius: 18px;
  overflow: hidden;
}

:deep(.coffee-table thead th) {
  color: #fffaf5;
  font-weight: 600;
  font-size: 14px;
  border: none;
  top: 0;
  z-index: 2;
  background-color: #6f4e37;
}
</style>