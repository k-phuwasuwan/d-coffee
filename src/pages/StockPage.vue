<template>
  <q-page padding>
    <div class="q-pa-md">
    <q-table
      flat bordered
      title="Stock-Detail"
      :rows="rows"
      :columns="columns"
      row-key="name"
      color="white"
    />
  </div>
  </q-page>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import type { QTableColumn } from 'quasar'
  import type { Stock } from 'src/Models'

  const rows = ref<Stock[]>([
  { id:1,name: 'Cupcake',qty: 305, used: 1 ,exp:'1/05/2026'},
])

  const columns: QTableColumn<Stock>[] = [
  {
  
    name: 'id',
    label: 'Id',
    field: 'id',
    align: 'left'
  },
  {
    name: 'name',
    label: 'Name',
    field: 'name',
    align: 'left'
  },
  {
    name: 'qty',
    label: 'Qty',
    field: 'qty',
    align: 'right'
  },
  {
    name: 'used',
    label: 'Used',
    field: 'used',
    align: 'right'
  }
  ,
  {
    name: 'exp',
    label: 'Exp',
    field: 'exp',
    align: 'right'
  }
]


</script>
