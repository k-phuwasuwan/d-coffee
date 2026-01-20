<template>
  <q-page padding class="bg-page">

    <q-card class="page-header q-mb-lg">
      <div class="row items-center no-wrap">

        <q-icon name="calendar_month" size="32px" class="header-icon q-mr-md" />

        <div>
          <div class="page-title">จัดการกะงาน</div>
          <div class="page-subtitle">
            จัดการตารางกะงานพนักงานในร้าน D-Coffee
          </div>
        </div>

      </div>
    </q-card>

    <q-card class="table-card">
      <q-card-section class="q-pa-none table-wrapper">
        <q-table :columns="columns" :rows="userStore.users" :rows-per-page-options="[8]" row-key="id"
          class="coffee-table" flat>

          <template v-slot:body-cell-status="{ row }">
            <q-td align="center">
              <q-chip :color="row.status === 'Working' ? 'green-2' : 'red-1'"
                :text-color="row.status === 'Working' ? 'green-9' : 'red-9'" class="text-weight-bold q-px-md">
                {{ row.status }}
              </q-chip>
            </q-td>
          </template>

          <template v-slot:body-cell-operation="{ row }">
            <q-td align="center" class="q-gutter-x-sm">
              <q-btn flat round color="brown-8" icon="edit_calendar" @click="edit(row)">
                <q-tooltip class="bg-brown-9">จัดตารางงานปกติ</q-tooltip>
              </q-btn>

              <q-btn flat round color="orange-9" icon="more_time" @click="openOTDialog(row)">
                <q-tooltip class="bg-orange-9">เพิ่มโอที (OT)</q-tooltip>
              </q-btn>
            </q-td>
          </template>

        </q-table>
      </q-card-section>
    </q-card>


  </q-page>

  <q-dialog v-model="dialog" persistent>
    <q-card style="min-width: 700px" class="rounded-borders">
      <q-card-section class="bg-brown-9 text-white row items-center">
        <div class="text-h6"><q-icon name="calendar_month" class="q-mr-sm" />ตารางงาน: {{ name }}</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div class="row q-col-gutter-lg">
          <div class="col-12 col-md-7">
            <div class="text-subtitle2 q-mb-xs text-brown-8">เลือกวันที่ทำงาน</div>
            <q-date :model-value="highlightedDates"
              @update:model-value="(val, reason, details) => handleDateClick(reason, details)" multiple
              mask="YYYY-MM-DD" minimal flat bordered :events="existingDates" event-color="brown-5" color="brown"
              class="full-width shadow-1" />
          </div>

          <div class="col-12 col-md-5">
            <div class="text-subtitle2 q-mb-sm text-brown-8">1. เลือกกะที่จะลง</div>
            <q-list bordered separator class="rounded-borders overflow-hidden">
              <q-item tag="label" v-ripple :class="{ 'bg-orange-1': selectedShift === 'morning' }">
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="morning" color="orange-8" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-brown-9 text-weight-bold">กะเช้า (Morning)</q-item-label>
                  <q-item-label caption class="text-brown-5">07:00 - 16:00</q-item-label>
                </q-item-section>
                <q-item-section side><q-icon name="wb_sunny" color="orange-5" /></q-item-section>
              </q-item>

              <q-item tag="label" v-ripple :class="{ 'bg-blue-grey-1': selectedShift === 'evening' }">
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="evening" color="blue-grey-8" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-brown-9 text-weight-bold">กะเย็น (Evening)</q-item-label>
                  <q-item-label caption class="text-brown-5">15:00 - 22:00</q-item-label>
                </q-item-section>
                <q-item-section side><q-icon name="dark_mode" color="blue-grey-5" /></q-item-section>
              </q-item>
            </q-list>

            <div class="q-mt-lg">
              <div class="text-subtitle2 q-mb-xs text-brown-8">2. ตรวจสอบรายการ:</div>
              <q-scroll-area style="height: 200px;" class="bg-grey-1 rounded-borders q-pa-sm">
                <div v-if="selectedSelections.length === 0" class="text-center text-grey-5 q-pa-md column flex-center"
                  style="height: 100%">
                  <q-icon name="event_busy" size="md" class="q-mb-sm" />
                  ยังไม่ได้เลือกวันในปฏิทิน
                </div>
                <q-list dense separator v-else>
                  <q-item v-for="item in sortedSelections" :key="item.date">
                    <q-item-section>
                      <q-item-label class="text-weight-bold text-brown-9">{{ item.date }}</q-item-label>
                      <q-item-label caption v-if="getOldShiftDetail(item.date)" class="text-orange-9">
                        *เดิม: {{ getOldShiftDetail(item.date) }}
                      </q-item-label>
                    </q-item-section>
                    <q-item-section side>
                      <q-badge :color="item.shift === 'morning' ? 'orange-8' : 'blue-grey-7'">
                        {{ item.shift === 'morning' ? 'กะเช้า' : 'กะเย็น' }}
                      </q-badge>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-scroll-area>

              <div
                class="bg-brown-1 text-brown-9 q-pa-sm text-center rounded-borders q-mt-sm text-weight-bold border-brown">
                เลือกทั้งหมด {{ selectedSelections.length }} วัน
              </div>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-separator color="grey-3" />

      <q-card-actions align="left" class="q-pa-md bg-grey-1">
        <q-btn flat label="ปิดหน้าต่าง" color="brown-8" v-close-popup />
        <q-space />
        <q-btn outline label="ลบตารางงาน" color="red-4" icon="delete" :disable="selectedSelections.length === 0"
          @click="deleteMonthlyAttendance" />
        <q-btn unelevated label="บันทึกตารางงาน" color="brown-8" icon="save" :disable="selectedSelections.length === 0"
          @click="executeSave" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="otDialog" persistent>
    <q-card style="min-width: 400px" class="rounded-borders">
      <q-card-section class="bg-brown-9 text-white row items-center">
        <div class="text-h6"><q-icon name="more_time" class="q-mr-sm" />เพิ่มโอที (OT)</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pa-md">
        <div class="text-subtitle2 q-mb-sm text-brown-8">
          <q-icon name="info" color="orange-9" /> เลือกได้เฉพาะวันที่มีตารางงาน
        </div>

        <q-date v-model="otDate" mask="YYYY-MM-DD" minimal flat bordered :events="existingDates" event-color="orange-9"
          color="orange-9" :options="isInExistingDates" class="full-width" />

        <div class="q-mt-md q-pa-sm rounded-borders transition-all" :class="otDate ? 'bg-orange-1' : 'bg-grey-2'">
          <div v-if="otDate" class="row items-center">
            <q-icon name="event_available" color="orange-9" size="sm" class="q-mr-sm" />
            <div>
              <div class="text-weight-bold text-brown-9">วันที่เลือก: {{ otDate }}</div>
              <div class="text-caption text-brown-6">ตารางงานหลัก: {{ getOldShiftDetail(otDate) }}</div>
            </div>
          </div>
          <div v-else class="text-center text-grey-6 italic q-pa-xs">
            กรุณาคลิกเลือกวันที่มีจุดสีในปฏิทิน
          </div>
        </div>

        <q-separator class="q-my-md" color="grey-3" />

        <div class="row items-center justify-between">
          <div class="text-subtitle1 text-weight-bold text-brown-9">จำนวน OT (ชม.)</div>
          <div class="row items-center q-gutter-x-md bg-grey-2 q-px-sm rounded-borders">
            <q-btn flat round size="sm" color="brown-8" icon="remove" @click="decreaseCount" :disable="daycount <= 0" />
            <div class="text-h5 text-weight-bold text-brown-10" style="min-width: 30px; text-align: center;">{{ daycount
            }}</div>
            <q-btn flat round size="sm" color="brown-8" icon="add" @click="increaseCount" :disable="daycount >= 4" />
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md bg-grey-1">
        <q-btn flat label="ปิดหน้าต่าง" color="brown-8" v-close-popup />
        <q-btn unelevated color="brown-9" label="บันทึกโอที" icon="save" @click="saveOnlyOT" :disable="!otDate" />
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
  { name: 'name', label: 'ชื่อพนักงาน', field: 'name', align: 'center', sortable: true },
  { name: 'telephone', label: 'เบอร์โทรศัพท์', field: 'telephone', align: 'center' },
  { name: 'role', label: 'ตำแหน่ง', field: 'role', align: 'center', sortable: true },
  { name: 'status', label: 'สถานะ', field: 'status', align: 'center', sortable: true },
  { name: 'operation', label: '', field: 'operation', align: 'center' }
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
  $q.notify({ message: 'จัดตารางงานปกติเรียบร้อย', color: 'brown-9', icon: 'check_circle' });
  dialog.value = false;
}

function deleteMonthlyAttendance() {
  if (selectedSelections.value.length === 0) return;

  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `คุณต้องการลบตารางงานของ ${name.value} ตามจำนวนวันที่เลือกไว้ (${selectedSelections.value.length} วัน) ใช่หรือไม่?`,
    cancel: true,
    persistent: true,
    color: 'brown' // Dialog button color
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
:deep(.coffee-table thead th) {
  color: #fffaf5;
  font-weight: 700;
  font-size: 14px;
  background-color: #4b3621;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:deep(.coffee-table tbody td) {
  border-bottom: 1px solid #efebe9;
}

.border-brown {
  border: 1px dashed #8d6e63;
}

.bg-page {
  background-color: #e2cfac;
}

.page-header {
  padding: 18px 24px;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffaf5, #f3e7d7);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: #4b2e1f;
}

.page-subtitle {
  font-size: 14px;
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
  background-color: #6f4e37;
}

.header-icon {
  color: #6f4e37;
  padding: 10px;
  border-radius: 12px;
}
</style>
