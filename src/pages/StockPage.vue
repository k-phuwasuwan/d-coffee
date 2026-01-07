<template>
  <q-page padding>
    <div class="top-section">
      <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300" placeholder="ค้นหาชื่อวัตถุดิบ">
        <template #append><q-icon name="search" /></template>
      </q-input>
      <div class="row_justify-end"><q-btn icon="add" @click="dialog = true">เพิ่มวัตถุดิบ</q-btn></div>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ id === 0 ? 'Add New stock' : 'Edit stock' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">
            <q-input filled v-model="name" label="ชื่อวัตถุดิบ :" lazy-rules
              :rules="[val => val && val.length > 0 || 'โปรดใส่ชื่อวัตถุดิบ']" />

            <q-input filled v-model="total" label="จำนวนวัตถุดิบทั้งหมด :" lazy-rules :rules="[
              val => val !== null && val !== '' || 'โปรดใส่จำนวนวัตถุดิบทั้งหมด'
            ]" />

            <q-input filled v-model="qty" label="จำนวนวัตถุดิบทั้งหมด ณ ปัจจุบัน :" lazy-rules :rules="[
              val => val !== null && val !== '' || 'โปรดใส่จำนวนวัตถุดิบทั้งหมด ณ ปัจจุบัน'
            ]" />
            <q-input filled v-model="used" label="จำนวนการใช้วัตถุดิบ :" lazy-rules :rules="[
              val => val !== null && val !== '' || 'โปรดใส่จำนวนการใช้วัตถุดิบ'
            ]" />

            <q-input filled type="date" v-model="exp" label="วันหมดอายุ :" lazy-rules :rules="[
              val => val !== null && val !== '' || 'โปรดใส่วันหมดอายุ'
            ]" />


            <div>
              <q-btn label="Submit" type="submit" color="primary" />
              <q-btn label="Reset" type="reset" color="primary" flat class="q-ml-sm" />
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn style="color:firebrick;" flat label="Cancel" @click="reset" />
          <q-btn flat label="Summit" @click="save" />
        </q-card-actions>
      </q-card>
    </q-dialog>



    <q-table dense :columns="columns" :rows="stockStore.Stocks" :filter="filter" table-header-class="bg-primary"
      :filter-method="filterByName" v-model:pagination="pagination" :rows-per-page-options="[0]" style="height: 500px;">
      <template v-slot:body-cell-operation="props">
        <q-td :props="props">
          <q-btn flat icon="edit" @click="edit(props.row)"></q-btn>
          <q-btn flat icon="delete" @click="remove(props.row)"></q-btn>
        </q-td>
      </template>
    </q-table>

  </q-page>

</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Stock } from 'src/Models'
import { type QTableColumn, type QForm } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
import type { QTableProps } from 'quasar'


const pagination = ref<QTableProps['pagination']>({
  page: 1,
  rowsPerPage: 0
})

const filter = ref('')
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
  }
  ,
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
  total.value = 0;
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

function onSubmit() {
  if (id.value === 0) {
    stockStore.addStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, exp: exp.value, checkdate: getToday() })

  } else {
    stockStore.updateStock({ id: id.value, name: name.value, total: total.value, qty: qty.value, used: used.value, exp: exp.value, checkdate: getToday() })

  }
  onReset()
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

const filterByName = (
  rows: readonly Stock[],
  terms: string
): readonly Stock[] => {
  if (!terms) return rows

  return rows.filter(r =>
    r.name.toLowerCase().includes(terms.toLowerCase())
  )
}

</script>

<style scoped>
.top-section {
  display: flex;
  max-width: auto;
  justify-content: center;
}

.searchBar {
  width: 450px;
  display: flex;
  padding-bottom: 20px;

}

.row_justify-end {
  margin-left: auto;
  width: 150px;
  height: 20px;
}
</style>