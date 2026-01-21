<template>
  <q-page padding class="bg-page">
    <q-card flat class="page-header q-mb-lg shadow-2">
      <div class="row items-center q-mb-md">
        <q-icon name="receipt" size="md" class="q-mr-sm" style="color:#6f4e37" />
        <div class="text-h4 text-bold text-brown-9">ประวัติการขาย</div>
        <q-space />
        <q-input outlined dense rounded v-model="filter" placeholder="ค้นหา . . .">
          <template v-slot:prepend><q-icon name="search" /></template>
        </q-input>

      </div>

      <q-separator class="q-mb-lg" />

      <div class=" row q-col-gutter-md items-center ">
        <div class="top-bar">
          <q-card flat class="summary-card text-white shadow-2 overflow-hidden">
            <q-card-section class="q-pa-md">
              <div class="text-subtitle2 opacity-70">รายจ่ายรวมทั้งหมด (ตามการกรอง)</div>
              <div class="text-h4 text-bold">{{ formatCurrency(filteredTotal) }} ฿</div>
            </q-card-section>
            <q-icon name="payments" size="100px" class="absolute-right q-mr-n-lg q-mt-n-sm opacity-20" />
          </q-card>

          <q-card flat class="summary-card text-white shadow-2 overflow-hidden">
            <q-card-section class="q-pa-md">
              <div class="text-subtitle2 opacity-70">จำนวนบิลทั้งหมด (ตามการกรอง)</div>
              <div class="text-h4 text-bold">{{ totalBills }} ใบ</div>
            </q-card-section>
            <q-icon name="receipt" size="100px" class="absolute-right q-mr-n-lg q-mt-n-sm opacity-20" />
          </q-card>
        </div>
        <div class="col-12 col-md-3">
          <q-card flat class="filter-card shadow-1 full-height row items-center q-pa-md">
            <div class="row items-center q-gutter-md full-width">
              <q-select class="brown-select" filled dense v-model="dateFilterMode" :options="filterOptions"
                label="ช่วงเวลาการแสดงผล" style="min-width: 200px" emit-value map-options color="brown-7" />

              <q-btn v-if="dateFilterMode === 'custom'" icon="calendar_month" outline color="brown-7"
                label="เลือกช่วงวันที่">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="customDateRange" range mask="DD/MM/YYYY" color="brown-7">
                    <div class="row items-center justify-end q-gutter-sm">
                      <q-btn label="ล้าง" color="grey" flat v-close-popup @click="customDateRange = null" />
                      <q-btn label="ตกลง" color="brown-7" flat v-close-popup />
                    </div>
                  </q-date>
                </q-popup-proxy>
                <q-badge v-if="customDateRange" floating color="red" rounded />
              </q-btn>

              <div v-if="dateFilterMode === 'custom' && customDateRange" class="text-caption text-grey-8">
                <q-icon name="info" color="blue" />
                {{ typeof customDateRange === 'string' ? customDateRange : `${customDateRange.from} -
                ${customDateRange.to}` }}
              </div>
            </div>
          </q-card>
        </div>
      </div>

    </q-card>
    <div class="container">



      <q-card flat bordered class="table-card shadow-2">
        <q-table :rows="filteredReceipts" :columns="columns" row-key="id" :filter="filter"
          no-data-label="ยังไม่มีรายการขาย" :pagination="{ rowsPerPage: 10 }" class="table-header"
          :rows-per-page-options="[0]">


          <template v-slot:body-cell-paymentMethod="props">
            <q-td :props="props">
              <q-chip :color="props.value === 'cash' ? 'green-5' : 'blue-5'" text-color="white" dense icon="payments">
                {{ props.value === 'cash' ? 'เงินสด' : 'QR Code' }}
              </q-chip>
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props" class="text-cneter">
              <q-btn round color="brown-9" icon="visibility" size="sm" @click="openReceipt(props.row)">
                <q-tooltip>ดูรายละเอียด / พิมพ์</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card>

      <q-dialog v-model="showReceiptDialog" persistent>
        <q-card style="width: 450px; border-radius: 15px;">
          <q-card-section class="bg-brown-9 text-white row items-center no-print">
            <div class="text-h6">รายละเอียดใบเสร็จ</div>
            <q-space />
            <q-btn icon="close" flat round dense v-close-popup />
          </q-card-section>

          <q-card-section class="q-pa-xl printable-area" v-if="selectedreciept">
            <div class="text-center">
              <q-icon name="local_cafe" size="70px" class="q-mr-sm" />
              <div class="text-h6 text-bold">D-Coffee</div>
              <div class="text-h4 text-bold">SALES RECEIPT</div>
              <div class="text-subtitle2 q-mt-xs">เลขที่อ้างอิง: #{{ selectedreciept.id }}</div>
              <div class="text-caption text-grey-7 q-mt-sm">
                วันที่: {{ selectedreciept.date }} <br>
                สมาชิก: {{ selectedreciept.memberName || '-' }} <br>
                พนักงาน: {{ selectedreciept.cashier }}
              </div>
            </div>

            <q-separator dashed color="black" class="q-my-lg" />

            <div class="row text-bold q-mb-md border-bottom-thick">
              <div class="col-6">รายการ</div>
              <div class="col-3 text-right">จำนวน</div>
              <div class="col-3 text-right">รวม</div>
            </div>

            <div v-for="(it, idx) in selectedreciept.items" :key="idx" class="row q-py-sm border-bottom">
              <div class="col-6">
                {{ it.name }}
                <span v-if="it.size" class="text-caption text-grey-8">({{ it.size }})</span>
              </div>
              <div class="col-3 text-right">{{ it.amount }}</div>
              <div class="col-3 text-right">{{ formatCurrency(it.totalPrice) }}</div>
            </div>



            <q-separator dashed color="black" class="q-my-lg" />

            <div class="row items-center justify-between text-h6">
              <div>รวมทั้งสิ้น</div>
              <div>{{ formatCurrency(selectedreciept.subTotal) }}</div>
            </div>

            <div v-if="selectedreciept.discount > 0" class="row items-center justify-between text-h6 text-red">
              <div>ส่วนลด</div>
              <div>-{{ formatCurrency(selectedreciept.discount) }}</div>
            </div>

            <q-separator spaced />

            <div class="row items-center justify-between text-h6 text-bold">
              <div>รวมสุทธิ</div>
              <div>{{ formatCurrency(selectedreciept.totalAmount) }}</div>
            </div>

            <template v-if="selectedreciept.paymentMethod === 'cash'">
              <div class="row items-center justify-between text-h6">
                <div>รับเงิน</div>
                <div>{{ formatCurrency(selectedreciept.cashReceived || 0) }}</div>
              </div>
              <div class="row items-center justify-between text-h6">
                <div>ทอน</div>
                <div>{{ formatCurrency(selectedreciept.change || 0) }}</div>
              </div>
              <div class="row items-center justify-between text-h6">
                <div>ได้รับแต้ม</div>
                <div>{{ (selectedreciept.point ?? 0) }} แต้ม</div>
              </div>
            </template>

            <template v-else>
              <div class="row items-center justify-between text-h6">
                <div>ได้รับแต้ม</div>
                <div>{{ (selectedreciept.point ?? 0) }} แต้ม</div>
              </div>
              <div class="row items-center justify-center q-mt-sm">
                <q-chip outline color="black" icon="qr_code_2">ชำระด้วย QR Code</q-chip>
              </div>
            </template>

            <div class="print-only text-center q-mt-xl">
              <div class="text-caption">** สำเนาใบเสร็จ **</div>
              <div class="q-mt-xl border-top q-pt-sm">ลงชื่อผู้รับเงิน</div>
            </div>
          </q-card-section>

          <q-card-actions align="center" class="no-print q-pb-lg">
            <q-btn unelevated color="brown-6" icon="print" label="พิมพ์ใบเสร็จ" @click="printReceipt" class="q-px-lg" />
            <q-btn flat color="black" label="ปิด" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRecieptStore } from 'src/stores/recieptStore';
import type { Reciept } from 'src/Models';
import type { QTableColumn } from 'quasar';
import { date } from 'quasar';

const recieptStore = useRecieptStore();
const filter = ref('');
const showReceiptDialog = ref(false);
const selectedreciept = ref<Reciept | null>(null);

// ตัวแปรสำหรับ Filter
const dateFilterMode = ref('all');
const customDateRange = ref(); // เก็บค่าจาก q-date

const columns: QTableColumn[] = [
  { name: 'id', label: 'เลขที่ใบเสร็จ', field: 'id', align: 'left', sortable: true },
  { name: 'date', label: 'วันที่ / เวลา', field: 'date', align: 'left', sortable: true },
  { name: 'memberName', label: 'สมาชิก', field: (row: Reciept) => row.memberName || 'ทั่วไป', align: 'left' },
  { name: 'paymentMethod', label: 'การชำระเงิน', field: 'paymentMethod', align: 'center' },
  { name: 'totalAmount', label: 'ยอดสุทธิ', field: 'totalAmount', align: 'right', sortable: true, format: (val: number) => formatCurrency(val) },
  { name: 'actions', label: 'ดูข้อมูล', field: 'actions', align: 'center' },
];

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

function openReceipt(reciept: Reciept) {
  selectedreciept.value = reciept;
  showReceiptDialog.value = true;
}

function printReceipt() {
  window.print();
}

function parseThaiDate(dateStr: string): Date | null {
  if (!dateStr) return null;

  try {
    const [dPart, tPart] = dateStr.split(' ');

    if (!dPart) return null;
    const parts = dPart.split('/');
    if (parts.length < 3) return null;
    const day = parseInt(parts[0]!, 10);
    const month = parseInt(parts[1]!, 10) - 1;
    let year = parseInt(parts[2]!, 10);
    if (year > 2400) {
      year -= 543;
    }
    let hour = 0, min = 0, sec = 0;
    if (tPart) {
      const tParts = tPart.split(':');
      if (tParts.length >= 2) {
        hour = parseInt(tParts[0]!, 10);
        min = parseInt(tParts[1]!, 10);
        if (tParts[2]) {
          sec = parseInt(tParts[2], 10);
        }
      }
    }

    return new Date(year, month, day, hour, min, sec);
  } catch (e) {
    console.error("Error parsing date:", dateStr, e);
    return null;
  }
}

const filteredReceipts = computed(() => {
  const mode = dateFilterMode.value;
  const now = new Date();

  if (mode === 'all') {
    return recieptStore.reciepts;
  }

  return recieptStore.reciepts.filter(r => {
    const rDate = parseThaiDate(r.date);
    if (!rDate) return false;

    if (mode === 'today') {

      return date.isSameDate(rDate, now, 'day');
    }

    if (mode === 'month') {
      return date.isSameDate(rDate, now, 'month');
    }

    if (mode === 'custom' && customDateRange.value) {
      if (typeof customDateRange.value === 'string') {
        const selectedDate = parseThaiDate(customDateRange.value);
        if (!selectedDate) return false;

        return date.isSameDate(rDate, selectedDate, 'day');
      }

      if (typeof customDateRange.value === 'object') {
        const fromStr = customDateRange.value.from;
        const toStr = customDateRange.value.to;

        if (!fromStr || !toStr) return false;

        const fromDate = parseThaiDate(fromStr);
        const toDate = parseThaiDate(toStr);

        if (!fromDate || !toDate) return false;

        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(23, 59, 59, 999);

        return date.isBetweenDates(rDate, fromDate, toDate, {
          inclusiveFrom: true,
          inclusiveTo: true,
          onlyDate: false
        });
      }
    }

    return true;
  });
});

const totalBills = computed(() => {
  return filteredReceipts.value.length;
})

const filteredTotal = computed(() => {
  return filteredReceipts.value.reduce((sum, item) => sum + item.totalAmount, 0);
});

const filterOptions = [
  { label: 'แสดงทั้งหมด', value: 'all' },
  { label: 'วันนี้', value: 'today' },
  { label: 'เดือนนี้', value: 'month' },
  { label: 'กำหนดเอง', value: 'custom' }
];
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


:deep(.q-field--outlined .q-field__control::before) {
  border-color: #6f4e37;
  background-color: white;
  border-width: 2px;
}

.top-bar {
  display: flex;
  gap: 10px;
}

.summary-card {
  background-color: #6f4e37;
  border-radius: 16px;
  gap: 100px;
  min-height: 100px;
  width: 350px;
}

.filter-card {
  background-color: #fffaf3;
  display: flex;
  justify-items: center;
  border-radius: 16px;
  min-height: 100px;
}

.brown-select :deep(.q-field__control) {
  background-color: #6f4e37;
  color: #6f4e37;

  border-radius: 12px;
}

.brown-select :deep(.q-field__native),
.brown-select :deep(.q-field__label) {
  color: white;
}

.brown-select :deep(.q-select__dropdown-icon) {
  color: white;
}

.brown-select :deep(.q-field__control:hover) {
  background-color: #5d3f2d;
}

.brown-select :deep(.q-field--filled .q-field__control::before),
.brown-select :deep(.q-field--filled .q-field__control::after) {
  display: none;
}

.brown-select :deep(.q-menu) {
  background-color: #fffaf3;
  border-radius: 12px;
}

.brown-select :deep(.q-item) {
  color: #4e342e;
}

.brown-select :deep(.q-item:hover),
.brown-select :deep(.q-item--active) {
  background-color: #e2cfac;
}

.brown-select-menu .q-item--active,
.brown-select-menu .q-item.q-router-link--active,
.brown-select-menu .q-item:focus,
.brown-select-menu .q-item:active {
  background-color: #4e342e !important;
  color: white !important;
}

.brown-select-menu .q-item {
  color: white;
}

.brown-select-menu .q-item:hover {
  background-color: #5d3f2d;
}

.table-card {
  margin-top: 16px;
  border-radius: 16px;
  background: #fffaf3;
}


.table-header {
  background-color: #6f4e37;
}

.table-header th {

  font-weight: 600;

}

:deep(.q-table__container) {
  background-color: transparent;
}

:deep(.q-table th) {
  color: white;
  font-size: 0.95rem;
  letter-spacing: 0.4px;
  background-color:
    #6f4e37;

}

:deep(.q-table td) {
  font-size: 0.9rem;
}

@media print {
  .no-print {
    display: none !important;
  }

  body>* {
    visibility: hidden;
  }

  .q-dialog,
  .q-dialog__inner,
  .q-card {
    visibility: visible !important;
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    box-shadow: none !important;
    background: white !important;
  }

  .printable-area {
    visibility: visible !important;
    width: 100% !important;
    padding: 0 !important;
  }

  .print-only {
    display: block !important;
  }
}

.print-only {
  display: none;
}
</style>