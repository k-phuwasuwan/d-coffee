<template>
  <q-page padding>
    <div class="top-section">
      <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
        placeholder="ค้นหาด้วยเบอร์โทรศัพท์">
        <template #append>
          <q-icon name="search" color="grey-6" />
        </template>
      </q-input>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ id === 0 ? 'เพิ่มสมาชิก' : 'แก้ไขสมาชิก' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">

            <q-input filled v-model="name" label="ชื่อสมาชิก *" lazy-rules
              :rules="[val => val && val.length > 0 || 'กรุณากรอกชื่อสมาชิก']" />

            <q-input filled v-model="phone" label="เบอร์โทรศัพท์ *" lazy-rules :rules="[
              val => val !== null && val !== '' || 'กรุณากรอกเบอร์โทรศัพท์',]" />

            <q-input filled type="number" v-model.number="point" label="แต้มสะสม *" lazy-rules
              :rules="[val => val !== null || 'กรุณากรอกแต้มสะสม', val => val >= 0 || 'Member point must be 0 or more']" />


            <q-input filled type="date" v-model="register" label="วันที่สมัครสมาชิก :" lazy-rules :rules="[
              val => val !== null && val !== '' || 'โปรดระบุวันที่สมัครสมาชิก']" />

            <div>
              <q-btn label="ยืนยัน" type="submit" color="primary" />
              <q-btn label="ยกเลิก" type="reset" color="primary" flat class="q-ml-sm" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-table :columns="columns" :rows="memberStore.members" :filter="filter" ::filtermethod="filterMembers"
      v-model:pagination="pagination" :rows-per-page-options="[0]" style="height:450px" bordered
      class="my-sticky-header-table shadow-5" table-header-class="bg-primary text-white"
      :cell-style="{ padding: '12px 16px' }">
    </q-table>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { QForm, type QTableColumn } from 'quasar';
import { useMemberStore } from '../stores/member-store';
import type { Member } from '../Models';

const dialog = ref(false)
const filter = ref('')
const form = ref<QForm | null>(null)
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
const id = ref(0)
const name = ref('')
const phone = ref('')
const point = ref(0)
const register = ref()

function onSubmit() {
  if (id.value === 0) {
    memberStore.addMember({ id: id.value, name: name.value, phone: phone.value, point: point.value, register: register.value })
  } else {
    memberStore.updateMember({ id: id.value, name: name.value, phone: phone.value, point: point.value, register: register.value })
  }
  dialog.value = false
  onReset()
}

function onReset() {
  id.value = 0
  name.value = ''
  phone.value = ''
  point.value = 0
  register.value = ''
  dialog.value = false
}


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
  rowsPerPage: 0 // กำหนดเป็น 0 เพื่อให้แสดง Records ทั้งหมดในหน้าเดียว
})
</script>

<style scoped>
.top-section {
  display: flex;
  max-width: auto;
  justify-content: left;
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
</style>
