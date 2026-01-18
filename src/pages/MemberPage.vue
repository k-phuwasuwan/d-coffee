<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div>
        <div class="page-title">สมาชิก</div>
        <div class="page-subtitle">ข้อมูลสมาชิก</div>
      </div>
      <q-space />

      <div class="top-section">
        <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
          placeholder="ค้นหาด้วยเบอร์โทรศัพท์">
          <template #append>
            <q-icon name="search" color="grey-6" />
          </template>
        </q-input>
      </div>
      <q-card class="table-card">
        <q-card-section class="q-pa-none table-wrapper">
          <q-table class="coffee-table" :columns="columns" :rows="memberStore.members" :filter="filter"
            ::filter-method="filterMembers" v-model:pagination="pagination" :rows-per-page-options="[0]"
            style="height: 450px" flat :cell-style="{ padding: '12px 16px' }" />
        </q-card-section>
      </q-card>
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
  }, {
    name: 'register',
    label: 'วันที่สมัครสมาชิก',
    field: 'register',
    align: 'center',
  },
]
const memberStore = useMemberStore()
function filterMembers(rows: Member[], terms: string) {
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
.top-section {
  display: flex;
  max-width: auto;
  justify-content: left;
  padding-top: 10px;
}

.searchBar {
  width: 450px;
  display: flex;
  padding-bottom: 20px;
}

.searchBar {
  width: 450px;
  border-radius: 999px;
}

/*พื้นหลังช่อง search*/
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

/* ตาราง */
:deep(.coffee-table thead th) {
  color: #fffaf5;
  font-weight: 600;
  font-size: 14px;
  border: none;
  top: 0;
  z-index: 2;
  background-color: #6f4e37;
}

.page-header {
  background: linear-gradient(180deg,
      #fffaf5,
      #f3e7d7);
  border-radius: 18px;
  padding: 18px 22px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 30px;
  font-weight: 700;
  color: #4b2e1f;
  letter-spacing: 0.3px;
}

.page-subtitle {
  font-size: 25px;
  color: #8a6d55;
  margin-top: 2px;
}
</style>
