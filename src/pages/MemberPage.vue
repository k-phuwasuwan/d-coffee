<template>
  <q-page padding class="bg-page">

    <!-- HEADER -->
    <q-card class="page-header q-mb-lg">
      <div class="row items-center">
        <q-icon name="account_circle" size="40px" class="header-icon q-mr-md" />


        <div>
          <div class="page-title">สมาชิก</div>
          <div class="page-subtitle">ข้อมูลสมาชิก</div>
        </div>

        <q-space />

        <q-input dense outlined rounded class="search-input" placeholder="ค้นหาด้วยเบอร์โทรศัพท์" v-model="filter">
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>

      </div>
    </q-card>

    <!-- TABLE -->
    <q-card class="table-card">
      <q-card-section class="q-pa-none table-wrapper">
        <q-table class="coffee-table" :columns="columns" :rows="memberStore.members" :filter="filter"
          :filter-method="filterMembers" v-model:pagination="pagination" :rows-per-page-options="[0]" flat
          style="height: 600px" :cell-style="{ padding: '12px 16px' }" />
      </q-card-section>
    </q-card>

  </q-page>
</template>



<script setup lang="ts">
import { ref } from 'vue';
import { type QTableColumn } from 'quasar';
import { useMemberStore } from '../stores/member-store';
import type { Member } from '../Models';

const filter = ref('')
const columns: QTableColumn[] = [
  {
    name: 'phone',
    label: 'เบอร์โทรศัพท์',
    field: 'phone',
    align: 'center',
  }, {
    name: 'name',
    label: 'ชื่อ',
    field: 'name',
    align: 'center',
  }, {
    name: 'point',
    label: 'แต้มสะสม',
    field: 'point',
    align: 'center',
    sortable: true
  }, {
    name: 'register',
    label: 'วันที่สมัครสมาชิก',
    field: 'register',
    align: 'center',
    sortable: true
  },
]
const memberStore = useMemberStore()
function filterMembers(
  rows: readonly Member[],
  terms: string
): readonly Member[] {
  if (!terms) return rows

  return rows.filter(m =>
    m.phone.includes(terms)
  )
}


const pagination = ref({
  sortBy: 'id',
  descending: false,
  page: 1,
  rowsPerPage: 0
})


</script>

<style scoped>
.bg-page {
  background-color: #e2cfac;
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

.search-input {
  width: 320px;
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

.header-icon {
  color: #6f4e37;
  padding: 10px;
  border-radius: 12px;
}
</style>
