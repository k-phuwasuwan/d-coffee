<template>
  <q-page padding>
    <!-- แถบบน -->
    <div class="q-mb-lg bg-white q-pa-md rounded-borders shadow-1">
      <div class="row items-center q-mb-md justify-between">
        <div class="col-12 col-md-5">
          <div class="text-h6 text-primary q-mb-xs">ตารางวัตถุดิบ</div>
          <div class="text-caption text-grey-7">จัดการข้อมูลวัตถุดิบในร้าน D-Coffee</div>
        </div>
        <div class="col-12 col-md-5 text-right row justify-end q-gutter-sm">
          <q-input outlined dense rounded v-model="stockStore.filter" placeholder="ค้นหาชื่อวัตถุ..."
            style="min-width: 200px;">
            <template v-slot:prepend><q-icon name="search" /></template>
          </q-input>
          <q-btn color="primary" icon="add" label="เพิ่มวัตถดิบ" unelevated rounded @click="dialog = true" />
        </div>
      </div>

      <q-separator class="q-mb-md" />

      <div class="row q-col-gutter-md items-center">
        <div class="col-12 col-md-auto">
          <q-icon name="filter_alt" color="" class="q-mr-sm" size="xs" />
          <span class="text-grey-7 q-mr-sm text-caption text-weight-bold">ตำแหน่ง : </span>
          <q-btn-toggle v-model="filterStock" rounded unelevated toggle-color="primary" color="grey-3"
            text-color="grey-8" :options="[
              { label: 'ทั้งหมด', value: null },
              { label: 'ใกล้หมดสต็อก', value: 'isLow' },
              { label: 'หมดสต็อก', value: 'isOut' },
            ]" size="sm" />
        </div>

        <div class="col-12 col-md-auto">
          <span class="text-grey-7 q-mr-sm text-caption text-weight-bold">สถานะ : </span>
          <q-btn-toggle v-model="filterExp" rounded unelevated toggle-color="primary" color="grey-3" text-color="grey-8"
            :options="[
              { label: 'ทั้งหมด', value: null },
              { label: 'ใกล้หมดอายุ', value: 'nearExpiry' },
              { label: 'หมดอายุ', value: 'Expired' },
            ]" size="sm" />
        </div>

        <div class="col-12 col-md text-right" v-if="filterStock || filterExp">
          <q-btn flat dense color="negative" icon="restart_alt" label="ล้างตัวกรอง" @click="resetFilters" size="sm" />
        </div>

      </div>
      <div class="col text-right">
        <q-btn v-if="statusFilter.length > 0" flat dense color="negative" icon="restart_alt" label="ล้างตัวกรอง"
          @click="resetFilters" size="sm" />
      </div>
    </div>


    <!-- dialog เพิ่มของ -->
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

            <q-input filled v-model="unit" label="หน่วยของวัตถุดิบ :" lazy-rules
              :rules="[val => val !== null && val !== '' || 'โปรดใส่หน่วยของวัตถุดิบ']" />

            <q-input filled type="date" v-model="exp" label="วันหมดอายุ :" />

          </q-form>
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn style="color:firebrick;" flat label="Cancel" @click="reset" />
          <q-btn flat label="Summit" @click="save" />
        </q-card-actions>
      </q-card>
    </q-dialog>


    <!-- ตาราง -->
    <q-table dense :columns="columns" :rows="filteredRows" :filter="stockStore.filter" table-header-class="bg-primary"
      :filter-method="stockStore.filterByName" v-model:pagination="stockStore.pagination" :rows-per-page-options="[0]"
      style="height: 450px;" :row-class="getRowClass">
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

          <q-icon v-if="isExpired(props.row.exp)" name="event_busy" color="red" size="sm">
            <q-tooltip>วัตถุดิบหมดอายุ</q-tooltip>
          </q-icon>

          <q-icon
            v-if="props.row.qty > (props.row.total * 0.3) && !isNearExpiry(props.row.exp) && !isExpired(props.row.exp)"
            name="check_circle" color="positive" size="sm">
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
const id = ref(0)
const name = ref('')
const total = ref()
const qty = ref()
const used = ref()
const unit = ref('')
const exp = ref('')
const checkdate = ref('')
const stockStore = useStockStore()
const dialog = ref(false)
const form = ref<QForm | null>(null)
const statusFilter = ref<string[]>([])
const filterStock = ref<string | null>(null);
const filterExp = ref<string | null>(null);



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
  },
  {
    name: 'unit',
    label: 'หน่วย',
    field: 'unit',
    align: 'center'
  },
  {
    name: 'exp',
    label: 'วันหมดอายุ',
    field: 'exp',
    align: 'center'
  },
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
  unit.value = '';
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
  unit.value = '';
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
  unit.value = row.unit;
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
          stockStore.addStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, unit: unit.value, exp: exp.value, checkdate: getToday() });
        } else {
          stockStore.updateStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, unit: unit.value, exp: exp.value, checkdate: getToday() });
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

function getDiffDays(expDate: string) {
  if (!expDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expDate);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}


function isNearExpiry(expDate: string) {
  const diffDays = getDiffDays(expDate);
  if (diffDays === null) return false;
  return diffDays > 0 && diffDays <= 7;
}

function isExpired(expDate: string) {
  const diffDays = getDiffDays(expDate);
  if (diffDays === null) return false;
  return diffDays <= 0;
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
  let rows = stockStore.Stocks;

  //ค้นหาด้วยชื่อ
  if (stockStore.filter) {
    rows = rows.filter(r =>
      r.name.toLowerCase().includes(stockStore.filter.toLowerCase())
    );
  }

  //กรองด้วย "ปริมาณในสต็อก"
  if (filterStock.value) {
    rows = rows.filter(r => {
      if (filterStock.value === 'isOut') return Number(r.qty) <= 0;
      if (filterStock.value === 'isLow') return Number(r.qty) > 0 && Number(r.qty) <= (Number(r.total) * 0.3);
      return true;
    });
  }

  //กรองด้วย "สถานะวันหมดอายุ"
  if (filterExp.value) {
    rows = rows.filter(r => {
      if (filterExp.value === 'nearExpiry') return isNearExpiry(r.exp);
      if (filterExp.value === 'Expired') return isExpired(r.exp);
      return true;
    });
  }

  return rows;
});



function resetFilters() {
  stockStore.filter = '';
  filterStock.value = null;
  filterExp.value = null;
}

</script>

<style scoped>
/* .header {
  size: 50px;
  padding-bottom: 10px;
} */

/* .top-section {
  display: flex;
  max-width: auto;
  justify-content: center;
  padding-bottom: 5px;
}

.searchBar {
  width: 450px;
  display: flex;
  padding-bottom: 3px;

} */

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
