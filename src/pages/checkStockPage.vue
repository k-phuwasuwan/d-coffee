<template>
  <q-page padding class="bg-page" style="padding-right: ;">
    <!-- ตารางวัตถุดิบ -->
    <q-scroll-area style="height: 800px">
      <q-card class="page-header q-mb-lg">
        <div class="row items-center">
          <q-icon name="inventory" size="40px" class="header-icon q-mr-md" />
          <div>
            <div class="page-title">ตรวจสอบคลังวัตถุดิบ</div>
            <div class="page-subtitle">ตรวจสอบคลังวัตถุดิบและปริมาณวัตถุดิบคงเหลือ</div>
          </div>
          <q-space />
        </div>
      </q-card>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <q-input class="search-input" rounded outlined v-model="filter" dense debounce="300"
            placeholder="ค้นหาชื่อวัตถุดิบ">
            <template #append><q-icon name="search" /></template>
          </q-input>
          <q-card class="table-card">
            <q-card-section class="q-pa-none table-wrapper">
              <q-table :columns="columns" :rows="checkStocks" row-key="id" @row-click="onRowClick"
                class="cursor-pointer shadow-2 coffee-table" :filter="filter" table-header-class="bg-primary text-white"
                :row-class="rowClass" v-model:pagination="pagination" :rows-per-page-options="[0]"
                style="height: 530px;">

                <template v-slot:body-cell-amount="props">
                  <q-td :props="props" class="text-right">
                    <q-badge v-if="props.row.qty === 0" color="negative" outline>Out of Stock</q-badge>
                    <div v-else>
                      <span class="text-bold text-subtitle1">{{ props.row.qty.toFixed(2) }}</span>
                      <small class="q-ml-xs text-grey-7">{{ getUnit(props.row.name) }}</small>
                      <div class="text-caption text-grey-5">จากทั้งหมด {{ props.row.total }}</div>
                    </div>
                  </q-td>
                </template>
              </q-table>
            </q-card-section>
          </q-card>
        </div>
        <!-- รายการเบิกใช้งาน -->
        <div class="col-12 col-md-6">
          <q-card class="cart-card shadow-2" flat bordered style="border-radius: 18px;">
            <q-card-section class="row items-center justify-between" style="background-color: #6f4e37; color: white;">
              <div class="text-h5 text-white text-bold">รายการเบิกใช้งาน</div>
              <q-btn size="sm" dense flat round icon="delete_sweep" color="white" @click="clearAll"
                title="ล้างทั้งหมด" />
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pa-none">
              <q-scroll-area style="height: 440px">
                <div v-if="usageItems.length === 0" class="text-center q-pa-xl text-grey-5">
                  <q-icon name="shopping_cart_checkout" size="64px" />
                  <div class="text-h6 q-mt-md">ยังไม่มีรายการที่เลือก</div>
                  <div>คลิกเลือกวัตถุดิบจากตารางซ้ายมือ</div>
                </div>

                <div v-else class="q-pa-sm">
                  <div v-for="item in usageItems" :key="item.id"
                    class="row items-center q-pa-md q-mb-sm border-bottom hover-bg">
                    <div class="col">
                      <div class="text-subtitle1 text-bold">{{ item.name }}</div>
                      <div class="text-caption text-negative">
                        ในคลังเหลือ: {{ item.maxAmount.toFixed(2) }} {{ getUnit(item.name) }}
                      </div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-x-sm">
                      <q-btn flat dense round icon="remove_circle_outline" color="primary" @click="decrease(item)" />

                      <q-input v-model.number="item.useAmount" type="number" outlined dense
                        input-class="text-center text-bold" style="width: 80px"
                        @update:model-value="(val) => validateInput(item, val)" />

                      <q-btn flat dense round icon="add_circle_outline" color="primary" @click="increase(item)" />
                      <div class="text-grey-8 text-caption" style="min-width: 40px">{{ getUnit(item.name) }}</div>
                      <q-btn flat dense round icon="cancel" color="negative" @click="removeItem(item)" />
                    </div>
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>

            <q-separator />
            <q-card-actions class="q-pa-md">
              <q-btn unelevated style="background-color:#6f4e37;color:white" label="ยืนยันการบันทึก"
                class="full-width text-bold" size="lg" :disabled="usageItems.length === 0" @click="confirmUsage" />
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <!-- <q-card class="page-header q-mb-lg">
        <div class="row items-center">
          <q-icon name="order_approve" size="40px" class="header-icon q-mr-md" />
          <div>
            <div class="page-title">ตรวจสอบคลังวัตถุดิบ</div>
            <div class="page-subtitle">ตรวจสอบคลังวัตถุดิบและปริมาณวัตถุดิบคงเหลือ</div>
          </div>
          <q-space />
        </div>
      </q-card> -->

      <!-- ประวัติการเบิกวัตถุดิบ -->
      <div class="col-12 q-mt-xl">
        <q-card class="page-header q-mb-lg">
          <div class="row items-center justify-between q-mb-md">
            <q-icon name="list" size="40px" class="header-icon q-mr-md" />
            <div>
              <div class="page-title">ประวัติการเบิกวัตถุดิบ</div>
            </div>
            <q-space />
            <q-btn color="brown-7" icon="summarize" label="รายงานสรุปช่วงเวลา" @click="showSummaryReport = true"
              padding="sm lg" />
          </div>
        </q-card>

        <q-table :rows="stockStore.history" :columns="historyColumns" row-key="id" flat bordered
          table-header-class="bg-primary text-white shadow-2" class="coffee-table" style="border-radius: 18px;">
          <template v-slot:body="props">
            <q-tr :props="props">
              <q-td v-for="col in props.cols" :key="col.name" :props="props">
                <template v-if="col.name === 'operation'">
                  <q-btn flat round color="primary" :icon="props.expand ? 'expand_less' : 'expand_more'"
                    @click="props.expand = !props.expand" />
                  <q-btn flat round color="grey-7" icon="print" @click="openReport(props.row)" />
                </template>
                <template v-else-if="col.name === 'totalUsedAmount'">
                  <q-badge color="blue-1" text-color="primary" class="text-bold q-pa-sm" style="font-size: 14px">
                    {{ col.value }} รายการ
                  </q-badge>
                </template>
                <template v-else>
                  {{ col.value }}
                </template>
              </q-td>
            </q-tr>
            <!-- ส่วนขยาย -->
            <q-tr v-show="props.expand" :props="props">
              <q-td colspan="100%" class="bg-grey-1">
                <q-card flat bordered class="q-ma-sm">
                  <q-card-section class="row items-center justify-between q-py-sm bg-white">
                    <div class="text-subtitle2 text-bold text-primary">📦 รายละเอียดการเบิก (ID: {{ props.row.id }})
                    </div>
                    <div>
                      <q-btn flat round dense icon="edit" color="warning" @click="editHistory(props.row)"
                        class="q-mr-sm" />
                      <q-btn flat round dense icon="delete" color="negative" @click="confirmDelete(props.row)" />
                    </div>
                  </q-card-section>
                  <q-separator />
                  <q-card-section class="q-pa-none">
                    <div v-for="(item, idx) in props.row.items" :key="idx"
                      class="row justify-between q-pa-md border-bottom bg-white">
                      <div class="text-bold">{{ item.name }}</div>
                      <div class="text-primary text-bold">
                        x {{ item.amount.toFixed(2) }}
                        <small class="text-grey-7">{{ getUnit(item.name) }}</small>
                      </div>
                    </div>
                  </q-card-section>
                </q-card>
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </div>
    </q-scroll-area>


    <!-- ใบเสร็จ -->
    <q-dialog v-model="showReport" persistent>
      <q-card style="width: 450px; border-radius: 18px;">
        <q-card-section class="bg-brown-7 text-white row items-center no-print">
          <div class="text-h6 ">บันทึกสำเร็จ</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-xl printable-area">
          <div class="text-center">
            <div class="text-h4 text-bold">STOCK RECEIPT</div>
            <div class="text-subtitle2 q-mt-xs">เลขที่อ้างอิง: #{{ reportId }}</div>
            <div class="text-caption text-grey-7 q-mt-sm">
              วันที่: {{ reportDate }} <br>
              ผู้ทำรายการ: {{ currentUser }}
            </div>
          </div>
          <q-separator dashed color="black" class="q-my-lg" />
          <div class="row text-bold q-mb-md border-bottom-thick">
            <div class="col-8">รายการวัตถุดิบ</div>
            <div class="col-4 text-right">จำนวน</div>
          </div>
          <div v-for="(item, index) in reportItems" :key="index" class="row q-py-sm border-bottom">
            <div class="col-8">{{ item.name }}</div>
            <div class="col-4 text-right text-bold">
              {{ item.useAmount.toFixed(2) }} <small>{{ getUnit(item.name) }}</small>
            </div>
          </div>
          <q-separator dashed color="black" class="q-my-lg" />
          <div class="row items-center justify-between text-h6 text-bold">
            <div>รวมเบิกทั้งสิ้น</div>
            <div>{{ reportItems.length }} รายการ</div>
          </div>
          <div class="print-only text-center q-mt-xl">
            <div class="q-mt-xl border-top q-pt-sm">ลงชื่อผู้รับของ</div>
          </div>
        </q-card-section>

        <q-card-actions align="center" class="no-print q-pb-lg">
          <q-btn unelevated color="brown-7" icon="print" label="พิมพ์ใบเบิก" @click="printReport" class="q-px-lg" />
          <q-btn flat color="primary" label="ปิดหน้าต่าง" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showEditDialog" persistent>
      <q-card style="min-width: 400px; border-radius: 18px;">
        <q-card-section class="bg-warning text-white">
          <div class="text-h6">🛠 แก้ไขรายการประวัติ</div>
          <div class="text-caption">บิลเลขที่ #{{ editingRecord?.id }}</div>
        </q-card-section>
        <q-card-section class="q-pt-md">
          <div v-for="(item, index) in tempEditItems" :key="index" class="row items-center q-mb-md">
            <div class="col-6 text-bold">{{ item.name }}</div>
            <div class="col-6">
              <q-input v-model.number="item.amount" type="number" dense outlined :suffix="getUnit(item.name)"
                bg-color="white" />
            </div>
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="ยกเลิก" color="grey-7" v-close-popup />
          <q-btn color="warning" text-color="black" label="บันทึกการแก้ไข" @click="saveEdit" class="text-bold" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- สรุปรายงานการเบิก -->

    <q-dialog v-model="showSummaryReport" persistent @hide="resetSummaryReport">
      <q-card class="summary-report-card shadow-10">
        <q-card-section class="bg-brown-7 text-white row items-center no-print">
          <div class="text-h6">สรุปรายงานการเบิก</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="no-print bg-grey-2 q-pa-md">
          <div class="row q-col-gutter-md items-end">
            <div class="col-12 col-md-4">
              <q-input v-model="startDate" type="date" label="จากวันที่" dense outlined bg-color="white" />
            </div>
            <div class="col-12 col-md-4">
              <q-input v-model="endDate" type="date" label="ถึงวันที่" dense outlined bg-color="white" />
            </div>
            <div class="col-12 col-md-4">
              <q-btn unelevated color="primary" icon="search" label="สร้างรายงาน" class="full-width text-bold"
                @click="generateSummaryReport" padding="sm" />
            </div>
          </div>
        </q-card-section>

        <q-card-section v-if="summaryItems.length" class="printable-area q-pa-xl">
          <div class="text-center">
            <div class="text-h4 text-bold">MATERIAL USAGE SUMMARY</div>
            <div class="text-subtitle1 text-grey-8">ช่วงวันที่ {{ startDate }} ถึง {{ endDate }}</div>
            <q-separator color="black" style="height: 2px;" class="q-my-md" />
          </div>

          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 15%">ลำดับ</th>
                <th style="width: 55%" class="text-left">รายการ</th>
                <th style="width: 30%" class="text-right">จำนวนรวมที่ใช้</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in summaryItems" :key="index">
                <td class="text-center">{{ index + 1 }}</td>
                <td class="text-bold">{{ item.name }}</td>
                <td class="text-right">
                  <span class="text-h6">{{ item.total.toFixed(2) }}</span>
                  <small class="q-ml-xs text-grey-7">{{ item.unit }}</small>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="row justify-end q-mt-xl">
            <div class="col-6">
              <div class="row justify-between text-h5 text-bold q-pa-md bg-grey-2 br-8">
                <span>รวมทั้งสิ้น:</span>
                <span class="text-primary">{{ summaryTotal }} รายการ</span>
              </div>
            </div>
          </div>

          <div class="print-only row justify-around q-mt-xl text-center">
            <div class="col-4 border-top q-pt-sm">เจ้าหน้าที่คลังสินค้า</div>
            <div class="col-4 border-top q-pt-sm">ผู้จัดการสาขา</div>
          </div>
          <div class="text-caption text-grey-6 q-mt-xl text-right">
            พิมพ์โดย: {{ currentUser }} | {{ new Date().toLocaleString('th-TH') }}
          </div>
        </q-card-section>

        <q-card-actions align="right" class="no-print q-pa-md">
          <q-btn outline color="grey-7" label="ปิด" v-close-popup />
          <q-btn class="bg-brown-7" color="secondary" icon="print" label="พิมพ์รายงาน" :disabled="!summaryItems.length"
            @click="printSummaryReport" padding="sm lg" />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-page>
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
const reportId = ref<number | string | null>(null);
const showSummaryReport = ref(false);
const startDate = ref('');
const endDate = ref('');
const summaryItems = ref<{ name: string; total: number; unit: string }[]>([]);
const summaryTotal = ref(0);

const pagination = ref<QTableProps['pagination']>({
  page: 1,
  rowsPerPage: 0
});

// --- Helper Functions ---
const getUnit = (name: string) => {
  const stock = stockStore.Stocks.find(s => s.name === name);
  return stock?.unit || 'หน่วย';
};

// --- Computed ---
const checkStocks = computed(() => stockStore.formattedStocks);
const currentUser = computed(() => authStore.user?.name || 'Admin');

// --- Core Methods ---
const onRowClick = (_evt: Event, row: StockDisplayItem) => {
  const originalStock = stockStore.Stocks.find(s => s.id === row.id);
  if (!originalStock || originalStock.qty <= 0) {
    $q.notify({ message: 'สินค้าหมดสต็อก', color: 'negative', position: 'top', icon: 'warning' });
    return;
  }

  const existing = usageItems.value.find(item => item.id === row.id);
  if (existing) {
    if (existing.useAmount + 1 <= originalStock.qty) {
      existing.useAmount++;
    } else {
      $q.notify({ message: 'สินค้าในคลังไม่พอ', color: 'warning', icon: 'priority_high' });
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

const validateInput = (item: StockUsageItem, val: string | number | null) => {
  const numVal = typeof val === 'string' ? parseFloat(val) : val;
  if (numVal === null || isNaN(numVal) || numVal <= 0) {
    item.useAmount = 0.1;
  } else if (numVal > item.maxAmount) {
    $q.notify({ message: `สต็อก ${item.name} มีเพียง ${item.maxAmount}`, color: 'negative', icon: 'priority_high' });
    item.useAmount = item.maxAmount;
  } else {
    item.useAmount = Number(numVal.toFixed(2));
  }
};

const confirmUsage = () => {
  if (usageItems.value.length === 0) return;
  const now = new Date();
  const dateStr = now.toLocaleString('th-TH');
  const checkdateUpdate = now.toISOString().slice(0, 10);

  const newHistory: StockHistory = {
    id: Date.now(),
    date: dateStr,
    checker: currentUser.value,
    items: usageItems.value.map(i => ({ name: i.name, amount: i.useAmount })),
    totalAmount: usageItems.value.length // เก็บจำนวนรายการที่เบิก
  };

  const newId = stockStore.addHistory(newHistory);

  usageItems.value.forEach((item) => {
    const original = stockStore.Stocks.find(s => s.id === item.id);
    if (original) {
      stockStore.updateStock({
        ...original,
        qty: Number((original.qty - item.useAmount).toFixed(2)),
        used: Number(((original.used || 0) + item.useAmount).toFixed(2)),
        checkdate: checkdateUpdate
      });
    }
  });

  reportItems.value = usageItems.value.map(i => ({ name: i.name, useAmount: i.useAmount }));
  reportDate.value = dateStr;
  reportId.value = newId;
  showReport.value = true;

  $q.notify({ type: 'positive', message: 'บันทึกการเบิกสำเร็จ', icon: 'check_circle' });
  clearAll();
};

const increase = (item: StockUsageItem) => {
  if (item.useAmount + 0.1 <= item.maxAmount) {
    item.useAmount = Number((item.useAmount + 0.1).toFixed(2));
  }
};

const decrease = (item: StockUsageItem) => {
  if (item.useAmount - 0.1 > 0) {
    item.useAmount = Number((item.useAmount - 0.1).toFixed(2));
  }
};

const removeItem = (item: StockUsageItem) => { usageItems.value = usageItems.value.filter(i => i.id !== item.id); };
const clearAll = () => { usageItems.value = []; };

const openReport = (record: StockHistory) => {
  reportItems.value = record.items.map(item => ({ name: item.name, useAmount: item.amount }));
  reportDate.value = record.date;
  reportId.value = record.id;
  showReport.value = true;
};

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
      historyEntry.items.forEach((oldItem) => {
        const stock = stockStore.Stocks.find(s => s.name === oldItem.name);
        if (stock) {
          stock.qty += oldItem.amount;
          stock.used = Math.max(0, (stock.used || 0) - oldItem.amount);
        }
      });
      tempEditItems.value.forEach((newItem) => {
        const stock = stockStore.Stocks.find(s => s.name === newItem.name);
        if (stock) {
          stock.qty -= newItem.amount;
          stock.used += newItem.amount;
        }
      });
      historyEntry.items = [...tempEditItems.value];
      historyEntry.totalAmount = tempEditItems.value.length;
      $q.notify({ type: 'positive', message: 'แก้ไขข้อมูลเรียบร้อย' });
      showEditDialog.value = false;
    }
  }
};

const confirmDelete = (record: StockHistory) => {
  $q.dialog({
    title: '⚠️ ยืนยันการลบประวัติ',
    message: `คุณต้องการลบรายการวันที่ ${record.date} ใช่หรือไม่?`,
    cancel: true,
    ok: { color: 'negative', label: 'ยืนยันการลบ' }
  }).onOk(() => {
    record.items.forEach((item) => {
      const stock = stockStore.Stocks.find(s => s.name === item.name);
      if (stock) {
        stock.qty += item.amount;
        stock.used = Math.max(0, (stock.used || 0) - item.amount);
        stockStore.updateStock(stock);
      }
    });
    const idx = stockStore.history.findIndex(h => h.id === record.id);
    if (idx !== -1) stockStore.history.splice(idx, 1);
    $q.notify({ type: 'positive', message: 'ลบประวัติแล้ว' });
  });
};

const generateSummaryReport = () => {
  if (!startDate.value || !endDate.value) return;
  const start = new Date(startDate.value); start.setHours(0, 0, 0, 0);
  const end = new Date(endDate.value); end.setHours(23, 59, 59, 999);

  const map = new Map<string, { total: number; unit: string }>();


  stockStore.history.forEach((record) => {
    const datePart = record.date.split(' ')[0];
    if (!datePart) return;
    const p = datePart.split('/');
    if (p.length === 3) {
      const recordDate = new Date(Number(p[2]) - 543, Number(p[1]) - 1, Number(p[0]));
      if (recordDate >= start && recordDate <= end) {

        record.items.forEach(item => {
          const unit = getUnit(item.name);
          const existing = map.get(item.name);
          if (existing) existing.total += item.amount;
          else map.set(item.name, { total: item.amount, unit });
        });
      }
    }
  });

  summaryItems.value = Array.from(map.entries()).map(([name, data]) => ({
    name, total: data.total, unit: data.unit
  }));
  summaryTotal.value = summaryItems.value.length; // นับจำนวนรายการ (ชนิดสินค้า)
};

const printReport = () => { window.print(); };
const printSummaryReport = () => { window.print(); };
const resetSummaryReport = () => { startDate.value = ''; endDate.value = ''; summaryItems.value = []; };

const columns: QTableProps['columns'] = [
  { name: 'id', label: 'ID', field: 'id', align: 'left', sortable: true },
  { name: 'name', label: 'ชื่อวัตถุดิบ', field: 'name', align: 'left', sortable: true },
  { name: 'amount', label: 'สถานะคลัง (คงเหลือ/ทั้งหมด)', field: 'qty', align: 'right' },
];

const historyColumns: QTableProps['columns'] = [
  { name: 'id', label: 'เลขที่บิล', field: 'id', align: 'left', sortable: true },
  { name: 'date', label: 'วันที่/เวลา', field: 'date', align: 'center', sortable: true },
  { name: 'checker', label: 'ผู้เบิก', field: 'checker', align: 'center' },
  { name: 'totalUsedAmount', label: 'รายการ', field: 'totalAmount', align: 'center' },
  { name: 'operation', label: 'จัดการ', field: 'id', align: 'right' },
];

const rowClass = (row: StockDisplayItem) => (row.qty === 0 ? 'bg-red-1' : '');
</script>

<style scoped>
.br-8 {
  border-radius: 18px;
}

.border-bottom {
  border-bottom: 1px solid #eeeeee;
}

.border-bottom-thick {
  border-bottom: 2px solid #333;
}

.border-top {
  border-top: 1px solid #333;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.report-table th {
  background-color: #f5f5f5 !important;
  border-top: 2px solid #000;
  border-bottom: 2px solid #000;
  padding: 12px;
  font-weight: bold;
}

.report-table td {
  border-bottom: 1px solid #ddd;
  padding: 12px;
}

.print-only {
  display: none;
}

@media print {
  body * {
    visibility: hidden;
  }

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
  }

  .no-print {
    display: none !important;
  }

  .printable-area {
    padding: 40px !important;
  }

  .print-only {
    display: block !important;
  }
}

.summary-report-card {
  min-width: 750px;
}

/* Med */
.bg-page {
  background-color: #e2cfac;
}

.search-input {
  width: 320px;
  padding-bottom: 20px;
}

:deep(.q-field--outlined .q-field__control::before) {
  border-color: #6f4e37;
  background-color: white;
  border-width: 2px;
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
  background-color:
    #6f4e37;
}

.page-header {
  padding: 18px 24px;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffaf5, #f3e7d7);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #4b2e1f;
}

.page-subtitle {
  font-size: 14px;
  color: #8a6d55;
  margin-top: 2px;
}

.header-icon {
  color: #6f4e37;
  padding: 10px;
  border-radius: 12px;
}
</style>
