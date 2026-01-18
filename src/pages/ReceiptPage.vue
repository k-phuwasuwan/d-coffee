<template>
  <q-page class="q-pa-md" style="background-color: #f5f5f5">
    <div class="container">

      <div class="row items-center justify-between q-mb-md">
        <div class="text-h4 text-bold text-brown-9">ประวัติการขาย</div>
        <q-btn color="brown-9" icon="arrow_back" label="กลับหน้า POS" @click="router.push('/pos_page')" unelevated />
      </div>

      <q-card flat bordered class="shadow-2">
        <q-table :rows="recieptStore.reciepts" :columns="columns" row-key="id" :filter="filter"
          no-data-label="ยังไม่มีรายการขาย" :pagination="{ rowsPerPage: 10 }"
          table-header-class="bg-brown-5 text-white">
          <template v-slot:top-right>
            <q-input borderless dense debounce="300" v-model="filter" placeholder="ค้นหา (เลขบิล, สมาชิก)">
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </template>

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
          <q-card-section class="bg-primary text-white row items-center no-print">
            <div class="text-h6">รายละเอียดใบเสร็จ</div>
            <q-space />
            <q-btn icon="close" flat round dense v-close-popup />
          </q-card-section>

          <q-card-section class="q-pa-xl printable-area" v-if="selectedreciept">
            <div class="text-center">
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
            </template>
            <template v-else>
              <div class="row items-center justify-center q-mt-sm">
                <q-chip outline color="primary" icon="qr_code_2">ชำระด้วย QR Code</q-chip>
              </div>
            </template>

            <div class="print-only text-center q-mt-xl">
              <div class="text-caption">** สำเนาใบเสร็จ **</div>
              <div class="q-mt-xl border-top q-pt-sm">ลงชื่อผู้รับเงิน</div>
            </div>
          </q-card-section>

          <q-card-actions align="center" class="no-print q-pb-lg">
            <q-btn unelevated color="secondary" icon="print" label="พิมพ์ใบเสร็จ" @click="printReceipt"
              class="q-px-lg" />
            <q-btn flat color="primary" label="ปิด" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useRecieptStore } from 'src/stores/recieptStore'; // ตรวจสอบ path ให้ตรงกับที่สร้าง
import type { Reciept } from 'src/Models'; // ตรวจสอบ path
import type { QTableColumn } from 'quasar';

const router = useRouter();
const recieptStore = useRecieptStore();
const filter = ref('');
const showReceiptDialog = ref(false);
const selectedreciept = ref<Reciept | null>(null);

const columns: QTableColumn[] = [

  {
    name: 'id',
    label: 'เลขที่ใบเสร็จ',
    field: 'id',
    align: 'left',
    sortable: true
  },

  {
    name: 'date',
    label: 'วันที่ / เวลา',
    field: 'date',
    align: 'left',
    sortable: true
  },

  {
    name: 'memberName',
    label: 'สมาชิก',
    field: (row: Reciept) => row.memberName || 'ทั่วไป',
    align: 'left'
  },
  {
    name: 'paymentMethod',
    label: 'การชำระเงิน',
    field: 'paymentMethod',
    align: 'center'
  },
  {
    name: 'totalAmount',
    label: 'ยอดสุทธิ',
    field: 'totalAmount',
    align: 'right',
    sortable: true,
    format: (val: number) => formatCurrency(val)
  },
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
</script>

<style scoped>
/* Styling สำหรับ Print (เหมือนหน้าเดิม) */
@media print {
  .no-print {
    display: none !important;
  }

  /* ซ่อน Background ของหน้าเว็บหลัก เวลาพิมพ์ */
  .q-page,
  .container,
  .q-table__container {
    background: white !important;
    visibility: hidden;
    height: 0;
  }

  /* บังคับให้ Dialog แสดงผลตอนพิมพ์ */
  .q-dialog {
    visibility: visible !important;
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
  }

  .printable-area {
    visibility: visible !important;
    width: 100%;
    position: absolute;
    left: 0;
    top: 0;
    padding: 0;
    margin: 0;
  }

  .print-only {
    display: block !important;
  }
}

.print-only {
  display: none;
}
</style>