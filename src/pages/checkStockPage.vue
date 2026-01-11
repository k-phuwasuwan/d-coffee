<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
          placeholder="ค้นหาชื่อวัตถุดิบ">
          <template #append><q-icon name="search" /></template>
        </q-input>
        <q-table :columns="columns" :rows="checkStocks" row-key="id" @row-click="onRowClick" class="cursor-pointer"
          :filter="filter" table-header-class="bg-primary" :filter-method="filterByName" v-model:pagination="pagination"
          :rows-per-page-options="[0]" style="height: 500px;" />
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
      ประวัติการเช็ค
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
import type { QTableProps } from 'quasar';
import type { StockDisplayItem, StockUsageItem } from 'src/Models';

const pagination = ref<QTableProps['pagination']>({
  page: 1,
  rowsPerPage: 0
})
const stockStore = useStockStore();
const $q = useQuasar();
const filter = ref('')

const usageItems = ref<StockUsageItem[]>([]);
const selectedItem = ref<StockDisplayItem | null>(null);
const checkStocks = stockStore.formattedStocks;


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
  selectedItem.value = row;
  const originalStock = stockStore.Stocks.find(s => s.id === row.id);
  if (!originalStock) return;

  const existing = usageItems.value.find(item => item.id === row.id);

  if (existing) {
    if (existing.useAmount < originalStock.qty) {
      existing.useAmount++;
    } else {
      $q.notify({ message: 'สินค้าในสต็อกไม่เพียงพอ', color: 'warning', position: 'top' });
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

  $q.notify({
    type: 'positive',
    message: `บันทึกการใช้งาน ${usageItems.value.length} รายการเรียบร้อยแล้ว`,
    position: 'top',
    timeout: 2000
  });

  clearAll();
};

const columns: QTableProps['columns'] = [
  { name: 'id', label: 'Id', field: 'id', align: 'left' },
  { name: 'name', label: 'ชื่อวัตถุดิบ', field: 'name', align: 'left' },
  { name: 'amount', label: 'คงเหลือ', field: 'amount', align: 'center' },
  { name: 'exp', label: 'วันหมดอายุ', field: 'exp', align: 'left' },
];
</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid #eeeeee;
}

.cart-row:hover {
  background: #f9f9f9;
}
</style>