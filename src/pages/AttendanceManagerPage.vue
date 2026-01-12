<template>
  <q-page padding>
    <q-table :columns="columns" :rows="userStore.users">
      <template v-slot:body-cell-operation="{ row }">
        <q-td>
          <q-btn flat icon="book" @click="edit(row)"></q-btn>
          <!-- <q-btn flat icon="delete" @click="delete (row)"></q-btn> -->
        </q-td>
      </template>
    </q-table>
  </q-page>

  <!-- --------------- dialog ---------------->

  <q-dialog v-model="dialog" persistent>
    <q-card style="min-width: 500px">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">จัดตารางงานรายเดือน: {{ name }}</div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-7">
            <div class="text-subtitle2 q-mb-xs">เลือกวันที่ทำงาน</div>
            <q-date v-model="workDates" multiple mask="YYYY-MM-DD" minimal flat bordered />
          </div>

          <div class="col-12 col-md-5">
            <div class="text-subtitle2 q-mb-sm">เลือกกะการทำงาน</div>
            <q-list bordered separator class="rounded-borders">
              <q-item tag="label" v-ripple>
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="morning" color="orange" />
                </q-item-section>
                <q-item-section>
                  <q-item-label avatar>กะเช้า</q-item-label>
                  <q-item-label caption>07:00 - 16:00</q-item-label>
                </q-item-section>
              </q-item>

              <q-item tag="label" v-ripple>
                <q-item-section avatar>
                  <q-radio v-model="selectedShift" val="evening" color="indigo" />
                </q-item-section>
                <q-item-section avatar>
                  <q-item-label>กะเย็น</q-item-label>
                  <q-item-label caption>15:00 - 22:00</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>

            <div class="q-mt-md bg-grey-2 q-pa-sm rounded-borders text-center">
              เลือกแล้ว <strong>{{ workDates.length }}</strong> วัน
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="ยกเลิก" color="grey-7" v-close-popup />

        <q-space /> <q-btn outline label="ลบตารางงาน" color="negative" icon="delete" :disable="workDates.length === 0"
          @click="deleteMonthlyAttendance" />

        <q-btn unelevated label="บันทึกตารางงาน" color="primary" icon="save" :disable="workDates.length === 0"
          @click="saveMonthlyAttendance" />
      </q-card-actions>
    </q-card>
  </q-dialog>

</template>

<script setup lang="ts">
import { type Member, type Attendance } from 'src/Models';
import { ref } from 'vue';
import { useQuasar, type QTableColumn } from 'quasar';
import { useUserStore } from 'src/stores/user-store';
import { useAttendanceStore } from 'src/stores/attendanceStore';

const userStore = useUserStore();
const attendanceStore = useAttendanceStore();
const $q = useQuasar();
const dialog = ref(false);
const id = ref(0);
const name = ref('');

const columns: QTableColumn[] = [
  { name: 'name', label: 'Name', field: 'name', align: 'center' },
  { name: 'role', label: 'Role', field: 'role', align: 'center' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  {
    name: 'operation',
    label: 'Detail',
    field: 'operation',
    align: 'center',
    style: 'width: 90px',
    headerStyle: 'width: 90px'
  }
];

// -------- dialog  ---------
const workDates = ref<string[]>([]);
const selectedShift = ref<'morning' | 'evening'>('morning');

const SHIFT_DETAILS = {
  morning: { label: 'กะเช้า', start: '07:00', end: '16:00' },
  evening: { label: 'กะเย็น', start: '15:00', end: '22:00' }
};

function edit(row: Member) {
  id.value = row.id;
  name.value = row.name;
  workDates.value = [];
  selectedShift.value = 'morning';
  dialog.value = true;
}

function saveMonthlyAttendance() {
  if (workDates.value.length === 0) {
    alert('กรุณาเลือกอย่างน้อย 1 วัน');
    return;
  }

  const shift = SHIFT_DETAILS[selectedShift.value];
  const attendanceData: Attendance[] = workDates.value.map(date => ({
    userId: id.value,
    date: date,
    startTime: shift.start,
    endTime: shift.end,
    shiftName: shift.label
  }));

  // บันทึกลง Store
  attendanceStore.addMultiple(attendanceData);

  $q.notify({
    message: 'บันทึกข้อมูลสำเร็จ',
    color: 'positive',
    position: 'top'
  });

  dialog.value = false;
}

function deleteMonthlyAttendance() {
  if (workDates.value.length === 0) return;

  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `คุณต้องการลบตารางงานของ ${name.value} จำนวน ${workDates.value.length} วันที่เลือกไว้ใช่หรือไม่?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    workDates.value.forEach(targetDate => {
      attendanceStore.removeAttendance(id.value, targetDate);
    });

    $q.notify({
      message: `ลบข้อมูล ${workDates.value.length} รายการเรียบร้อยแล้ว`,
      color: 'negative',
      icon: 'delete',
      position: 'top'
    });

    workDates.value = [];
    dialog.value = false;
  });
}
</script>
