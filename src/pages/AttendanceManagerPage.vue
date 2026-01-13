<template>
  <q-page padding>
    <q-table :columns="columns" :rows="userStore.users" row-key="id">
      <template v-slot:body-cell-operation="{ row }">
        <q-td align="center">
          <q-btn flat round color="primary" icon="edit_calendar" @click="edit(row)">
            <q-tooltip>จัดตารางงาน</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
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
          @click="saveMonthlyAttendance" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { type Member, type Attendance } from 'src/Models';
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
  { name: 'name', label: 'ชื่อ-นามสกุล', field: 'name', align: 'left', sortable: true },
  { name: 'role', label: 'ตำแหน่ง', field: 'role', align: 'center' },
  { name: 'status', label: 'สถานะ', field: 'status', align: 'center' },
  { name: 'operation', label: 'จัดการ', field: 'operation', align: 'center' }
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

function edit(row: Member) {
  id.value = row.id;
  name.value = row.name;
  selectedShift.value = 'morning';

  const userAttendance = attendanceStore.attendanceList.filter(a => a.userId === row.id);
  selectedSelections.value = userAttendance.map(a => ({
    date: a.date,
    shift: a.shiftName === 'กะเย็น' ? 'evening' : 'morning'
  }));

  dialog.value = true;
}

function saveMonthlyAttendance() {
  if (selectedSelections.value.length === 0) return;

  const attendanceData: Attendance[] = selectedSelections.value.map(item => {
    const shiftInfo = SHIFT_DETAILS[item.shift];
    return {
      userId: id.value,
      date: item.date,
      startTime: shiftInfo.start,
      endTime: shiftInfo.end,
      shiftName: shiftInfo.label
    };
  });

  try {
    attendanceStore.addMultiple(attendanceData);
    $q.notify({
      message: `บันทึกตารางงาน ${name.value} เรียบร้อยแล้ว`,
      color: 'positive',
      icon: 'check_circle'
    });
    dialog.value = false;
  } catch {
    $q.notify({ message: 'เกิดข้อผิดพลาดในการบันทึก', color: 'negative' });
  }
}

function deleteMonthlyAttendance() {
  if (selectedSelections.value.length === 0) return;

  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `คุณต้องการลบตารางงานของ ${name.value} ตามจำนวนวันที่เลือกไว้ (${selectedSelections.value.length} วัน) ใช่หรือไม่?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    // ลบทีละวันตามที่เลือกไว้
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
</script>
