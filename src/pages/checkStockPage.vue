<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
          placeholder="ค้นหาชื่อวัตถุดิบ">
          <template #append><q-icon name="search" /></template>
        </q-input>
        <!-- ตารางวัตถุดิบ -->
        <q-table :columns="columns" :rows="checkStocks" row-key="id" @row-click="onRowClick" class="cursor-pointer"
          :filter="filter" table-header-class="bg-primary text-white" :filter-method="filterByName"
          :row-class="rowClass" v-model:pagination="pagination" :rows-per-page-options="[0]" style="height: 494px;">
          <template v-slot:body-cell-amount="props">
            <q-td :props="props">
              <q-badge v-if="props.row.qty === 0" color="negative" outline>Out of Stock</q-badge>
              <span v-else>
                {{ props.row.qty }}/{{ props.row.total }}
              </span>
            </q-td>
          </template>
        </q-table>
      </div>
      <!-- รายการใช้งาน -->
      <div class="col-12 col-md-6">
        <q-card class="cart-card" flat bordered>
          <q-card-section class="row items-center justify-between">
            <div class="text-h5">รายการใช้งาน</div>
            <q-btn size="sm" dense flat round icon="delete_sweep" @click="clearAll" title="ล้างทั้งหมด" />
          </q-card-section>
          <q-separator />

          <q-card-section class="q-pa-none">
            <q-scroll-area style="height: 400px">
              <div v-if="usageItems.length === 0" class="text-center q-pa-xl text-grey-6">
                <q-icon name="shopping_basket" size="50px" />
                <div>ยังไม่มีรายการที่เลือก</div>
              </div>

              <div class="cart-table">
                <div v-for="item in usageItems" :key="item.id" class="cart-row row items-center q-pa-md border-bottom">
                  <div class="col">
                    <div class="text-subtitle1 text-bold">{{ item.name }}</div>
                    <div class="text-caption text-grey-7">คงเหลือ : {{ item.maxAmount - item.useAmount }}</div>
                  </div>
                  <div class="row items-center no-wrap q-gutter-sm">
                    <q-btn outline dense round size="sm" icon="remove" @click="decrease(item)" color="primary" />
                    <div class="text-h6 q-px-md">{{ item.useAmount }}</div>
                    <q-btn outline dense round size="sm" icon="add" @click="increase(item)" color="primary" />
                    <q-btn flat dense round icon="delete" color="negative" @click="removeItem(item)" class="q-ml-md" />
                  </div>
                </div>
              </div>
            </q-scroll-area>
          </q-card-section>

          <q-separator />
          <q-card-actions align="right" class="q-pa-md">
            <q-btn unelevated color="primary" label="บันทึกการใช้งาน" class="full-width"
              :disabled="usageItems.length === 0" @click="confirmUsage" />
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <!-- ตารางประวัติ -->

    <div class="col-12 q-mt-xl">
      <q-btn color="secondary" icon="summarize" label="พิมพ์รายงานรวม" class="q-mb-md"
        @click="showSummaryReport = true" />
      <q-table title="ประวัติการตรวจ Stock" :rows="stockStore.history" :columns="historyColumns" row-key="id" flat
        bordered table-header-class="bg-primary text-white">
        <template v-slot:body="props">
          <q-tr :props="props">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <template v-if="col.name === 'operation'">
                <q-btn flat round :icon="props.expand ? 'expand_less' : 'expand_more'"
                  @click="props.expand = !props.expand" />
                <q-btn flat round icon="print" @click="openReport(props.row)" />
              </template>
              <template v-else>
                {{ col.value }}
              </template>
            </q-td>
          </q-tr>
          <!-- ส่วนขยาย -->
          <q-tr v-show="props.expand" :props="props">
            <q-td colspan="100%">
              <q-card flat bordered class="q-ma-sm bg-grey-1">
                <div style="display: flex;">
                  <q-card-section class="text-subtitle2 text-bold">รายละเอียด </q-card-section>
                  <div style="margin-left: 890px; margin-top: 5px;">
                    <q-btn flat round icon="edit" @click="editHistory(props.row)" style="text-align: right;" />
                    <q-btn flat round dense icon="delete" color="negative" @click="confirmDelete(props.row)"
                      style="text-align: right;" />
                  </div>
                </div>

                <q-separator />
                <q-card-section>
                  <div v-for="(item, idx) in props.row.items" :key="idx"
                    class="row justify-between q-py-xs border-bottom">
                    <div>{{ item.name }}</div>
                    <div class="text-primary text-bold">{{ item.amount }} หน่วย</div>
                  </div>
                  <div class="row justify-between text-bold q-mt-sm">
                    <div>รวมทั้งสิ้น</div>
                    <div>{{ props.row.totalAmount }} รายการ</div>
                  </div>
                </q-card-section>
              </q-card>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </div>
  </q-page>

  <!-- ใบสรุปการเบิกใช้งาน -->
  <q-dialog class="report" v-model="showReport" persistent>
    <q-card style="min-width: 400px; border-radius: 15px;">
      <q-card-section class="bg-primary text-white row items-center">
        <div class="text-h6">ใบสรุปการเบิกใช้งาน</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pa-md">
        <div class="text-center q-mb-md">
          <div class="text-h5 text-bold">STOCK REPORT</div>
          <div class="text-subtitle2 text-grey-9">ID: {{ reportId }}</div>
          <div class="text-caption text-grey-7">วันที่บันทึก : {{ reportDate }}</div>
          <div class="text-caption text-grey-7">ผู้ตรวจสอบ : {{ currentUser }}</div>
        </div>
        <q-separator dashed class="q-my-md" />

        <div class="row text-bold q-pb-sm">
          <div class="col-8">รายการ</div>
          <div class="col-4 text-right">จำนวน</div>
        </div>

        <div v-for="(item, index) in reportItems" :key="index" class="row q-py-xs">
          <div class="col-8">{{ item.name }}</div>
          <div class="col-4 text-right text-primary text-bold">{{ item.useAmount }}</div>
        </div>

        <q-separator dashed class="q-my-md" />
        <div class="row items-center justify-between text-h6">
          <div>รวมทั้งสิ้น</div>
          <div>{{ totalUsedAmount }} รายการ</div>
        </div>
      </q-card-section>

      <q-card-actions align="center" class="q-pb-md">
        <q-btn outline color="primary" icon="print" label="พิมพ์ใบรีพอร์ต" @click="printReport" />
        <q-btn unelevated color="primary" label="ปิด" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <!-- การเเก้ไขประวัติ -->
  <q-dialog v-model="showEditDialog" persistent>
    <q-card style="min-width: 350px">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">แก้ไขรายการประวัติ</div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div v-for="(item, index) in tempEditItems" :key="index" class="row items-center q-mb-sm">
          <div class="col-7">{{ item.name }}</div>
          <div class="col-5">
            <q-input v-model.number="item.amount" type="number" dense outlined suffix="หน่วย" />
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="ยกเลิก" v-close-popup />
        <q-btn color="green" label="บันทึกการแก้ไข" @click="saveEdit" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <!-- ปริ้นใบสรุป -->
  <q-dialog v-model="showSummaryReport" persistent @hide="resetSummaryReport">
    <q-card class="summary-report-card">

      <!-- Header -->
      <q-card-section class="bg-secondary text-white no-print">
        <div class="text-h6">รายงานสรุปการใช้ Stock</div>
      </q-card-section>

      <!-- Filter -->
      <q-card-section class="no-print">
        <div class="row q-col-gutter-md items-end">
          <div class="col-12 col-md-4">
            <q-input v-model="startDate" type="date" label="จากวันที่" dense outlined />
          </div>
          <div class="col-12 col-md-4">
            <q-input v-model="endDate" type="date" label="ถึงวันที่" dense outlined />
          </div>
          <div class="col-12 col-md-4">
            <q-btn unelevated color="primary" icon="assessment" label="สร้างรายงาน" class="full-width"
              @click="generateSummaryReport" />
          </div>
        </div>
      </q-card-section>

      <!-- Report -->
      <q-card-section v-if="summaryItems.length" class="printable-area">

        <!-- Title -->
        <div class="text-center q-mb-lg">
          <div class="text-h5 text-bold">รายงานสรุปการเบิกวัตถุดิบ</div>
          <div class="text-subtitle2 text-grey-7">
            ระยะเวลา {{ startDate }} ถึง {{ endDate }}
          </div>
          <div class="text-caption text-grey-6">
            พิมพ์เมื่อ {{ new Date().toLocaleString('th-TH') }}
          </div>
        </div>

        <q-separator spaced />

        <!-- Table Header -->
        <div class="row text-bold bg-grey-3 q-pa-sm">
          <div class="col-8">ชื่อวัตถุดิบ</div>
          <div class="col-4 text-right">จำนวนที่ใช้รวม</div>
        </div>

        <!-- Table Body -->
        <div v-for="item in summaryItems" :key="item.name" class="row q-pa-sm border-bottom">
          <div class="col-8">{{ item.name }}</div>
          <div class="col-4 text-right text-bold text-primary">
            {{ item.total }}
          </div>
        </div>

        <q-separator spaced />

        <!-- Summary -->
        <div class="row justify-between text-subtitle1 text-bold q-mt-md">
          <div>จำนวนวัตถุดิบทั้งหมด</div>
          <div>{{ summaryItems.length }} รายการ</div>
        </div>

        <div class="row justify-between text-h6 text-bold text-primary">
          <div>ปริมาณการใช้รวม</div>
          <div>{{ summaryTotal }} หน่วย</div>
        </div>

      </q-card-section>

      <!-- Actions -->
      <q-card-actions align="center" class="no-print q-pa-md">
        <q-btn outline color="primary" icon="print" label="พิมพ์รายงานสรุป" :disabled="!summaryItems.length"
          @click="printSummaryReport" />
        <q-btn flat label="ปิด" v-close-popup />
      </q-card-actions>

    </q-card>
  </q-dialog>

</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
import { useAuthStore } from 'src/stores/authStore';
import type { QTableProps } from 'quasar';
import type { StockDisplayItem, StockUsageItem, StockHistory, ReportDisplayItem } from 'src/Models';


const stockStore = useStockStore();
const authStore = useAuthStore();
const $q = useQuasar();

// --- States ---
const filter = ref('');
const usageItems = ref<StockUsageItem[]>([]);
const showReport = ref(false);
const reportItems = ref<ReportDisplayItem[]>([]);
const reportDate = ref('');
const showEditDialog = ref(false);
const editingRecord = ref<StockHistory | null>(null);
const tempEditItems = ref<StockHistory['items']>([]);
const reportId = ref();
const showSummaryReport = ref(false);
const startDate = ref('');
const endDate = ref('');
const summaryItems = ref<{ name: string; total: number }[]>([]);
const summaryTotal = ref(0);



const pagination = ref<QTableProps['pagination']>({
  page: 1,
  rowsPerPage: 0
});

// --- Computed ---
const checkStocks = computed(() => stockStore.formattedStocks);
const currentUser = computed(() => authStore.user?.name || 'Unknown User');
const totalUsedAmount = computed(() =>
  reportItems.value.reduce((sum, item) => sum + item.useAmount, 0)
);

// --- Methods ---

const onRowClick = (_evt: Event, row: StockDisplayItem) => {
  const originalStock = stockStore.Stocks.find(s => s.id === row.id);
  if (!originalStock || originalStock.qty <= 0) {
    $q.notify({ message: 'สินค้าหมดสต็อก', color: 'negative', position: 'top' });
    return;
  }

  const existing = usageItems.value.find(item => item.id === row.id);
  if (existing) {
    if (existing.useAmount < originalStock.qty) {
      existing.useAmount++;
    } else {
      $q.notify({ message: 'เกินจำนวนที่มีในคลัง', color: 'warning' });
    }
  } else {
    usageItems.value.push({
      id: row.id,
      name: row.name,
      useAmount: 1,
      maxAmount: originalStock.qty
    });
  }
};

const confirmUsage = () => {
  if (usageItems.value.length === 0) return;
  const now = new Date();
  const dateStr = now.toLocaleString('th-TH');
  const checkdateUpdate = now.toISOString().slice(0, 10);
  const newHistory: StockHistory = {
    id: 0,
    date: dateStr,
    checker: currentUser.value,
    items: usageItems.value.map(i => ({ name: i.name, amount: i.useAmount })),
    totalAmount: usageItems.value.reduce((sum, i) => sum + i.useAmount, 0)
  };

  //การอัปเดตข้อมูลลง Store (History)

  const newId = stockStore.addHistory(newHistory);
  //การอัปเดตจำนวน Stock
  usageItems.value.forEach((item) => {
    const original = stockStore.Stocks.find(s => s.id === item.id);
    if (original) {
      stockStore.updateStock({
        ...original,
        qty: original.qty - item.useAmount,
        used: (original.used || 0) + item.useAmount,
        checkdate: checkdateUpdate
      });
    }
  });

  //เตรียมแสดง Report
  reportItems.value = usageItems.value.map(i => ({ name: i.name, useAmount: i.useAmount }));
  reportDate.value = dateStr;
  showReport.value = true;
  reportId.value = newId;
  $q.notify({ type: 'positive', message: 'บันทึกสำเร็จ' });
  clearAll();
};

// Functions จัดการไอเทมเบิก
const increase = (item: StockUsageItem) => { if (item.useAmount < item.maxAmount) item.useAmount++; };
const decrease = (item: StockUsageItem) => { if (item.useAmount > 1) item.useAmount--; };
const removeItem = (item: StockUsageItem) => {
  usageItems.value = usageItems.value.filter(i => i.id !== item.id);
};
const clearAll = () => { usageItems.value = []; };

const openReport = (record: StockHistory) => {
  reportItems.value = record.items.map(item => ({ name: item.name, useAmount: item.amount }));
  reportDate.value = record.date;
  showReport.value = true;
};

// function การเเก้ไขประวัติ
const editHistory = (record: StockHistory) => {
  editingRecord.value = { ...record };
  tempEditItems.value = record.items.map(item => ({ ...item }));
  showEditDialog.value = true;
};

const saveEdit = () => {
  if (!editingRecord.value) return;

  const index = stockStore.history.findIndex(h => h.id === editingRecord.value?.id);

  if (index !== -1) {
    const historyEntry = stockStore.history[index];
    if (historyEntry) {
      // --- คืนค่า Stock เก่า (Revert) ---
      historyEntry.items.forEach((oldItem) => {
        const stock = stockStore.Stocks.find(s => s.name === oldItem.name);
        if (stock) {
          stock.qty += oldItem.amount;
          stock.used = Math.max(0, (stock.used || 0) - oldItem.amount);
        }
      });
      // --- หัก Stock ใหม่ (Update) ---
      tempEditItems.value.forEach((newItem) => {
        const stock = stockStore.Stocks.find(s => s.name === newItem.name);
        if (stock) {
          stock.qty -= newItem.amount;
          stock.used += newItem.amount;
        }
      });
      // --- อัปเดตกลับไปยัง Store ---
      historyEntry.items = [...tempEditItems.value];
      historyEntry.totalAmount = tempEditItems.value.reduce((sum, i) => sum + i.amount, 0);
      $q.notify({ type: 'positive', message: 'แก้ไขข้อมูลเรียบร้อย' });
      showEditDialog.value = false;
    }
  }
};

//ลบประวัติ
const confirmDelete = (record: StockHistory) => {
  $q.dialog({
    title: 'ยืนยันการลบประวัติ',
    message: `คุณต้องการลบรายการวันที่ ${record.date} ใช่หรือไม่? (ระบบจะคืนจำนวนสต็อกให้โดยอัตโนมัติ)`,
    persistent: true,
    ok: {
      color: 'negative',
      label: 'ยืนยันการลบ'
    },
    cancel: {
      flat: true,
      label: 'ยกเลิก'
    }
  }).onOk(() => {
    deleteHistory(record);
  });
};

const deleteHistory = (record: StockHistory) => {
  // 1. คืนค่าจำนวน Stock กลับไปที่คลังสินค้า
  record.items.forEach((itemInHistory) => {
    const stock = stockStore.Stocks.find(s => s.name === itemInHistory.name);
    if (stock) {
      // คืนค่า: จำนวนคงเหลือเพิ่มขึ้น และ จำนวนที่ใช้ไปลดลง
      stock.qty += itemInHistory.amount;
      stock.used = Math.max(0, (stock.used || 0) - itemInHistory.amount);

      // อัปเดตข้อมูลใน Store (ถ้ามีฟังก์ชัน updateStock)
      stockStore.updateStock(stock);
    }
  });

  // 2. ลบรายการออกจาก History ใน Store
  const index = stockStore.history.findIndex(h => h.id === record.id);
  if (index !== -1) {
    stockStore.history.splice(index, 1);
  }

  $q.notify({
    type: 'positive',
    message: 'ลบประวัติและคืนค่าสต็อกเรียบร้อยแล้ว',
    position: 'top'
  });
};

const printReport = () => { window.print(); };

// ตารางวัตถุดิบ
const columns: QTableProps['columns'] = [
  { name: 'id', label: 'ID', field: 'id', align: 'left' },
  { name: 'name', label: 'ชื่อวัตถุดิบ', field: 'name', align: 'center', sortable: true },
  { name: 'amount', label: 'คงเหลือ', field: row => row.qty, align: 'center' },
  { name: 'exp', label: 'วันหมดอายุ', field: 'exp', align: 'center' },
];
// ตารางประวัติ
const historyColumns: QTableProps['columns'] = [
  { name: 'id', label: 'เลขที่บิล', field: 'id', align: 'left', sortable: true },
  { name: 'date', label: 'วันที่/เวลา', field: 'date', align: 'center', sortable: true },
  { name: 'checker', label: 'ผู้ตรวจสอบ', field: 'checker', align: 'center' },
  { name: 'totalUsedAmount', label: 'จำนวนที่ใช้ไป(ชิ้น)', field: 'totalAmount', align: 'center' },
  { name: 'operation', label: 'การจัดการ', field: 'id', align: 'center' },
];

const rowClass = (row: StockDisplayItem) => (row.qty === 0 ? 'out-of-stock' : '');

const filterByName = (rows: readonly StockDisplayItem[], terms: string) => {
  if (!terms) return [...rows];
  return rows.filter(r => r.name.toLowerCase().includes(terms.toLowerCase()));
};

//print
const generateSummaryReport = () => {
  if (!startDate.value || !endDate.value) {
    $q.notify({ type: 'warning', message: 'กรุณาเลือกช่วงวันที่' });
    return;
  }

  // วันที่จาก Input (จะมาเป็น "2026-01-14")
  const start = new Date(startDate.value);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate.value);
  end.setHours(23, 59, 59, 999);

  const map = new Map<string, number>();

  stockStore.history.forEach((record) => {
    // 1. ตรวจสอบว่ามีข้อมูลวันที่จริงหรือไม่
    if (!record.date) return;

    // 2. แยกส่วนวันที่และเวลา
    const parts = record.date.split(' ');
    const datePart = parts[0]; // จะได้ "11/1/2569"

    if (!datePart) return; // ถ้าแยกไม่ออกให้ข้ามรายการนี้ไป

    // 3. แยก วัน/เดือน/ปี
    const dateDetails = datePart.split('/');

    // ตรวจสอบว่าต้องมีครบทั้ง 3 ส่วน (วัน, เดือน, ปี)
    if (dateDetails.length === 3) {
      const d = Number(dateDetails[0]);
      const m = Number(dateDetails[1]);
      const y = Number(dateDetails[2]);

      // ตรวจสอบว่าเป็นตัวเลขที่ถูกต้อง (ไม่ใช่ NaN)
      if (!isNaN(d) && !isNaN(m) && !isNaN(y)) {
        // แปลง พ.ศ. เป็น ค.ศ. (ลบ 543)
        const recordDate = new Date(y - 543, m - 1, d);

        if (recordDate >= start && recordDate <= end) {
          record.items.forEach(item => {
            map.set(item.name, (map.get(item.name) || 0) + item.amount);
          });
        }
      }
    }
  });

  summaryItems.value = Array.from(map.entries()).map(([name, total]) => ({
    name,
    total
  }));

  summaryTotal.value = summaryItems.value.reduce((s, i) => s + i.total, 0);

  if (summaryItems.value.length === 0) {
    $q.notify({ message: 'ไม่พบข้อมูลในช่วงเวลาที่เลือก', color: 'orange' });
  }
};

const printSummaryReport = () => {
  window.print();
};

const resetSummaryReport = () => {
  startDate.value = ''
  endDate.value = ''
  summaryItems.value = []
}

</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid #eeeeee;
}

/* คลาสสำหรับซ่อนสิ่งที่ไม่ต้องการตอนพิมพ์ เช่น ปุ่ม */
.no-print {
  display: block;
}

@media print {

  /* ซ่อนทุกอย่างในหน้าจอหลัก */
  body * {
    visibility: hidden;
  }

  /* แสดงเฉพาะตัว Dialog ที่เปิดอยู่ */
  .q-dialog,
  .q-dialog * {
    visibility: visible;
  }

  .q-dialog {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 0;
  }

  /* ซ่อนปุ่มต่างๆ และส่วน Input วันที่ในแผ่นกระดาษ */
  .no-print,
  .q-btn,
  .q-field,
  .q-card__actions {
    display: none !important;
  }

  /* ทำให้ Card ขยายเต็มหน้ากระดาษ */
  .q-card {
    box-shadow: none !important;
    border: none !important;
    width: 100% !important;
    max-width: 100% !important;
  }
}

.summary-report-card {
  min-width: 600px;
  max-width: 800px;
  border-radius: 12px;
}

.border-bottom {
  border-bottom: 1px solid #e0e0e0;
}

.printable-area {
  padding: 24px;
}

@media print {
  .no-print {
    display: none !important;
  }

  .summary-report-card {
    box-shadow: none;
    max-width: 100%;
  }
}
</style>