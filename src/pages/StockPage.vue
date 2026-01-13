<template>
  <q-page padding>
    <!-- <div class="header">ตารางวัตถุดิบ</div> -->
    <div class="top-section q-gutter-sm items-center">
      <q-input class="searchBar" rounded outlined v-model="stockStore.filter" dense debounce="300"
        placeholder="ค้นหาชื่อวัตถุดิบ">
        <template #append><q-icon name="search" /></template>
      </q-input>

      <q-select outlined dense v-model="statusFilter" :options="statusOptions" label="กรองตามสถานะ" emit-value
        map-options style="min-width: 150px" rounded />

      <div class="row_justify-end"><q-btn icon="add" color="primary" @click="dialog = true">เพิ่มวัตถุดิบ</q-btn></div>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ id === 0 ? 'Add New stock' : 'Edit stock' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @reset="onReset" class="q-gutter-md">
            <q-input filled v-model="name" label="ชื่อวัตถุดิบ :" lazy-rules
              :rules="[val => val && val.length > 0 || 'โปรดใส่ชื่อวัตถุดิบ']" />

            <q-input filled type="number" v-model.number="total" label="จำนวนวัตถุดิบทั้งหมด :" lazy-rules
              :rules="[val => val !== null && val !== '' || 'โปรดใส่จำนวนวัตถุดิบทั้งหมด']" />

            <q-input filled type="number" v-model.number="qty" label="จำนวนวัตถุดิบทั้งหมด ณ ปัจจุบัน :" lazy-rules
              :rules="[val => val !== null && val !== '' || 'โปรดใส่จำนวนวัตถุดิบทั้งหมด ณ ปัจจุบัน']" />

            <q-input filled type="number" v-model.number="used" label="จำนวนการใช้วัตถุดิบ :" lazy-rules
              :rules="[val => val !== null && val !== '' || 'โปรดใส่จำนวนการใช้วัตถุดิบ']" />

            <q-input filled type="date" v-model="exp" label="วันหมดอายุ :" />

          </q-form>
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn style="color:firebrick;" flat label="Cancel" @click="reset" />
          <q-btn flat label="Summit" @click="save" />
        </q-card-actions>
      </q-card>
    </q-dialog>


    <!-- แก้ :rows ให้ดึงจาก stockStore -->
    <q-table dense :columns="columns" :rows="filteredRows" :filter="stockStore.filter" table-header-class="bg-primary"
      :filter-method="stockStore.filterByName" v-model:pagination="stockStore.pagination" :rows-per-page-options="[0]"
      style="height: 500px;" :row-class="getRowClass">
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <q-icon v-if="props.row.qty <= (props.row.total * 0.3) && props.row.qty !== 0" name="warning" color="orange"
            size="sm" class="q-mr-xs">
            <q-tooltip>ใกล้หมดสต็อก (เหลือต่ำกว่า 30%)</q-tooltip>
          </q-icon>

          <q-icon v-if="props.row.qty === 0" name="warning" color="negative" size="sm" class="q-mr-xs">
            <q-tooltip>วัตถุดิบหมดสต็อก</q-tooltip>
          </q-icon>

          <q-icon v-if="isNearExpiry(props.row.exp)" name="event_busy" color="warning" size="sm">
            <q-tooltip>วัตถุดิบใกล้หมดอายุ</q-tooltip>
          </q-icon>

          <q-icon v-if="props.row.qty > (props.row.total * 0.3) && !isNearExpiry(props.row.exp)" name="check_circle"
            color="positive" size="sm">
            <q-tooltip>ปกติ</q-tooltip>
          </q-icon>
        </q-td>
      </template>

      <template v-slot:body-cell-operation="props">
        <q-td :props="props">
          <q-btn flat icon="edit" color="primary" @click="edit(props.row)"></q-btn>
          <q-btn flat icon="delete" color="negative" @click="remove(props.row)"></q-btn>
        </q-td>
      </template>
    </q-table>

  </q-page>

</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Stock } from 'src/Models'
import { type QTableColumn, type QForm } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
// import type { QTableProps } from 'quasar'

// ย้ายไป stockStore
// const pagination = ref<QTableProps['pagination']>({
//   page: 1,
//   rowsPerPage: 0
// })

// const filter = ref('')
const id = ref()
const name = ref('')
const total = ref()
const qty = ref()
const used = ref()
const exp = ref('')
const checkdate = ref('')
const stockStore = useStockStore()
const dialog = ref(false)
const form = ref<QForm | null>(null)
const statusFilter = ref('all')

const statusOptions = [
  { label: 'ทั้งหมด', value: 'all' },
  { label: 'หมดสต็อก', value: 'outOfStock' },
  { label: 'ใกล้หมดสต็อก', value: 'lowStock' },
  { label: 'ใกล้หมดอายุ', value: 'nearExpiry' }
]


const columns: QTableColumn[] = [
  {

    name: 'id',
    label: 'Id',
    field: 'id',
    align: 'center',
    sortable: true
  },
  {
    name: 'name',
    label: 'ชื่อวัตถุดิบ',
    field: 'name',
    align: 'center'
  },
  {
    name: 'total',
    label: 'จำนวนทั้งหมด',
    field: 'total',
    align: 'center'
  },
  {
    name: 'qty',
    label: 'จำนวนปัจจุบัน',
    field: 'qty',
    align: 'center'
  },
  {
    name: 'used',
    label: 'จำนวนที่ใช้ไป',
    field: 'used',
    align: 'center'
  }
  ,
  {
    name: 'exp',
    label: 'วันหมดอายุ',
    field: 'exp',
    align: 'center'
  }
  ,
  {
    name: 'checkdate',
    label: 'วันที่เช็ค',
    field: 'checkdate',
    align: 'center'
  },
  {
    name: 'status',
    label: 'สถานะ',
    field: 'status',
    align: 'center'
  },
  {
    name: 'operation',
    label: 'เเก้ไข',
    field: 'operation',
    align: 'center'
  },

]

function reset() {
  form.value?.resetValidation();
  id.value = 0;
  name.value = '';
  total.value = 0;
  qty.value = 0;
  used.value = 0;
  exp.value = '';
  checkdate.value = '';
  dialog.value = false;
}


function onReset() {
  id.value = 0
  name.value = '';
  total.value = 0;
  qty.value = 0;
  used.value = 0;
  exp.value = '';
  checkdate.value = '';
  dialog.value = false
}

function edit(row: Stock) {
  dialog.value = true
  id.value = row.id
  name.value = row.name;
  total.value = row.total;
  qty.value = row.qty;
  used.value = row.used;
  exp.value = row.exp;
  checkdate.value = getToday();

}

function remove(row: Stock) {
  stockStore.delStock(row)
}

function save() {
  form.value
    ?.validate()
    .then((success) => {
      if (success) {
        if (id.value === 0) {
          stockStore.addStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, exp: exp.value, checkdate: getToday() });
        } else {
          stockStore.updateStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, exp: exp.value, checkdate: getToday() });
        }
        dialog.value = false;
        onReset();
      }
    })
    .catch((err) => {
      console.error('Validation error:', err);
    });

}


function getToday() {
  return new Date().toISOString().slice(0, 10)
}

// const filterByName = (
//   rows: readonly Stock[],
//   terms: string
// ): readonly Stock[] => {
//   if (!terms) return rows

//   return rows.filter(r =>
//     r.name.toLowerCase().includes(terms.toLowerCase())
//   )
// }

function isNearExpiry(expDate: string) {
  if (!expDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expDate);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays <= 7;
}

function getRowClass(row: Stock): string {
  const currentQty = Number(row.qty);
  const totalQty = Number(row.total);

  if (currentQty <= 0) {
    return 'bg-red-1';
  }

  if (currentQty <= (totalQty * 0.3)) {
    return 'bg-orange-1';
  }

  return '';
}
const filteredRows = computed(() => {
  let rows = stockStore.Stocks

  if (stockStore.filter) {
    rows = rows.filter(r => r.name.toLowerCase().includes(stockStore.filter.toLowerCase()))
  }
  if (statusFilter.value === 'outOfStock') {
    rows = rows.filter(r => Number(r.qty) <= 0)
  }
  else if (statusFilter.value === 'lowStock') {
    rows = rows.filter(r => Number(r.qty) > 0 && Number(r.qty) <= (Number(r.total) * 0.3))
  }
  else if (statusFilter.value === 'nearExpiry') {
    rows = rows.filter(r => isNearExpiry(r.exp))
  }

  return rows
})

</script>

<style scoped>
/* .header {
  size: 50px;
  padding-bottom: 10px;
} */

.top-section {
  display: flex;
  max-width: auto;
  justify-content: center;
  padding-bottom: 5px;
}

.searchBar {
  width: 450px;
  display: flex;
  padding-bottom: 3px;

}

.row_justify-end {
  margin-left: 500px;
  margin-bottom: 13px;
  width: 150px;
  height: 20px;
  padding-bottom: 20px;
}


:deep(.bg-red-1 td) {
  background-color: #ffebee !important;
  color: #c62828 !important;
  font-weight: bold;
}

:deep(.bg-orange-1 td) {
  background-color: #fff3e0 !important;
}

:deep(.bg-red-1:hover td),
:deep(.bg-orange-1:hover td) {
  background-color: inherit !important;
  filter: brightness(0.95);
}
</style>
