<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
          placeholder="ค้นหาชื่อวัตถุดิบ">
          <template #append><q-icon name="search" /></template>
        </q-input>
        <q-table :columns="columns" :rows="checkStocks" row-key="id" @row-click="onRowClick" class="cursor-pointer"
          :filter="filter" table-header-class="bg-primary text-white" :filter-method="filterByName"
          :row-class="rowClass" v-model:pagination="pagination" :rows-per-page-options="[0]" style="height: 500px;">
          <template v-slot:body-cell-amount="props">
            <q-td :props="props">
              <q-badge v-if="props.row.qty === 0" color="negative" outline>
                Out of Stock
              </q-badge>
              <span v-else>
                {{ props.row.qty }}/{{ props.row.total }}
              </span>
            </q-td>
          </template>
        </q-table>
      </div>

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
                    <div class="text-caption text-grey-7">มีในสต็อก: {{ item.maxAmount }}</div>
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
    <div>
      <div class="col-12 q-mt-xl">
        <q-table title="ประวัติการตรวจ Stock" :rows="stockStore.history" :columns="historyColumns" row-key="id" flat
          bordered table-header-class="bg-primary text-white">
          <template v-slot:body-cell-items="props">
            <q-td :props="props">
              <div v-for="(item, index) in props.value" :key="index">
                <q-badge outline color="grey-8" class="q-ma-xs">
                  {{ item.name }} ({{ item.amount }})
                </q-badge>
              </div>
            </q-td>
          </template>
          <template v-slot:body-cell-operation="props">
            <q-td :props="props">
              <q-btn flat icon="print" @click="openReport(props.row)"></q-btn>
            </q-td>
          </template>
        </q-table>
      </div>
    </div>
  </q-page>
  <q-dialog class="report" v-model="showReport">
    <q-card style="min-width: 400px; border-radius: 15px;">
      <q-card-section class="bg-primary text-white row items-center">
        <div class="text-h6">ใบสรุปการเบิกใช้งาน</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pa-md">
        <div class="text-center q-mb-md">
          <div class="text-h5 text-bold">STOCK REPORT</div>
          <div class="text-caption text-grey-7">วันที่บันทึก : {{ reportDate }}</div>
          <div class="text-caption text-grey-7">ผู้ตรวจสอบ : {{ currentUser }}</div>
        </div>

        <q-separator dashed class="q-my-md" />

        <div class="row text-bold q-pb-sm">
          <div class="col-8">รายการ</div>
          <div class="col-4 text-right">จำนวนที่ใช้(หน่วย)</div>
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
        <q-btn unelevated color="primary" label="ตกลง" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
import type { QTableProps } from 'quasar';
import type { StockDisplayItem, StockUsageItem } from 'src/Models';
import { useAuthStore } from 'src/stores/authStore';
import type { StockHistory } from 'src/Models';
import type { ReportDisplayItem } from 'src/Models';

const pagination = ref<QTableProps['pagination']>({
  page: 1,
  rowsPerPage: 0
})
const printReport = () => {
  window.print();
};

const stockStore = useStockStore();
const $q = useQuasar();
const filter = ref('')
const usageItems = ref<StockUsageItem[]>([]);
const checkStocks = stockStore.formattedStocks;
const authStore = useAuthStore();
const showReport = ref(false);
const reportItems = ref<ReportDisplayItem[]>([]);
const now = new Date();
const reportDateStr = now.toLocaleString('th-TH');
const reportDate = ref('');
const currentUser = authStore.user?.email || 'Unknown User';

const rowClass = (row: StockDisplayItem) => {
  return row.qty === 0 ? 'out-of-stock' : '';
};

const openReport = (record: StockHistory) => {
  reportItems.value = record.items.map(item => ({
    name: item.name,
    useAmount: item.amount
  }));

  reportDate.value = record.date;
  showReport.value = true;
};

const filterByName = (
  rows: readonly StockDisplayItem[],
  terms: string
): StockDisplayItem[] => {
  if (!terms) return [...rows];

  return rows.filter(r =>
    r.name.toLowerCase().includes(terms.toLowerCase())
  );
}

const onRowClick = (_evt: unknown, row: StockDisplayItem) => {
  const originalStock = stockStore.Stocks.find(s => s.id === row.id);
  if (!originalStock) return;
  if (originalStock.qty === 0) {
    $q.notify({
      message: 'วัตถุดิบนี้หมดสต็อกแล้ว',
      color: 'negative',
      position: 'top'
    });
    return;
  }

  const existing = usageItems.value.find(item => item.id === row.id);

  if (existing) {
    if (existing.useAmount < originalStock.qty) {
      existing.useAmount++;
    } else {
      $q.notify({
        message: 'สินค้าในสต็อกไม่เพียงพอ',
        color: 'warning',
        position: 'top'
      });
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

const historyColumns: QTableProps['columns'] = [
  {
    name: 'date',
    label: 'วันที่/เวลา',
    field: 'date',
    align: 'left',
    sortable: true
  },
  {
    name: 'checker',
    label: 'ผู้ตรวจสอบ',
    field: 'checker',
    align: 'left'
  },
  {
    name: 'items',
    label: 'รายการที่เบิก (จำนวน)',
    field: 'items',
    align: 'left'
  },
  {
    name: 'amount',
    label: 'คงเหลือ',
    field: row => row.qty,
    align: 'center'
  }
  ,
  {
    name: 'operation',
    label: 'Print',
    field: 'operation',
    align: 'center'
  },
];

const increase = (item: StockUsageItem) => {
  if (item.useAmount < item.maxAmount) item.useAmount++;
};

const decrease = (item: StockUsageItem) => {
  if (item.useAmount > 1) item.useAmount--;
};

const removeItem = (item: StockUsageItem) => {
  const index = usageItems.value.findIndex(i => i.id === item.id);
  if (index !== -1) usageItems.value.splice(index, 1);
};

const clearAll = () => {
  usageItems.value = [];
};

const confirmUsage = () => {
  if (usageItems.value.length === 0) return;


  const newHistory: StockHistory = {
    id: `REC-${now.getTime()}`,
    date: reportDateStr,
    checker: currentUser,
    items: usageItems.value.map(i => ({ name: i.name, amount: i.useAmount })),
    totalAmount: usageItems.value.reduce((sum, i) => sum + i.useAmount, 0)
  };

  stockStore.addHistory(newHistory);

  usageItems.value.forEach((item) => {
    const original = stockStore.Stocks.find(s => s.id === item.id);
    if (original) {
      stockStore.updateStock({
        ...original,
        qty: original.qty - item.useAmount,
        used: original.used + item.useAmount
      });
    }
  });
  reportItems.value = usageItems.value.map(item => ({
    name: item.name,
    useAmount: item.useAmount
  }));
  reportDate.value = reportDateStr;
  clearAll();
  showReport.value = true;
  $q.notify({
    type: 'positive',
    message: `บันทึกการใช้งาน ${usageItems.value.length} รายการเรียบร้อยแล้ว`,
    position: 'top',
    timeout: 2000
  });

  clearAll();
};

const columns: QTableProps['columns'] = [
  {
    name: 'id',
    label: 'Id',
    field: 'id',
    align: 'left'
  },
  {
    name: 'name',
    label: 'ชื่อวัตถุดิบ',
    field: 'name',
    align: 'center'
  },
  {
    name: 'amount',
    label: 'คงเหลือ',
    field: 'amount',
    align: 'center'
  },
  {
    name: 'exp',
    label: 'วันหมดอายุ',
    field: 'exp',
    align: 'center'
  },
];

const totalUsedAmount = computed(() =>
  reportItems.value.reduce(
    (sum, item) => sum + item.useAmount,
    0
  )
);

</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid #eeeeee;
}

.searchBar {
  width: 300px;
  margin-bottom: 5px;
}

.cart-row:hover {
  background: #f9f9f9;
}

.out-of-stock {
  opacity: 0.5;
  pointer-events: none;
}
</style>