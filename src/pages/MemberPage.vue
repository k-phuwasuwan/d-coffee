<template>
  <q-page padding>
    <div class="top-section">
      <q-input class="searchBar" rounded outlined v-model="filter" dense debounce="300"
        placeholder="ค้นหาด้วยเบอร์โทรศัพท์">
        <template #append>
          <q-icon name="search" color="grey-6" />
        </template>
      </q-input>

      <div class="row_justify-end">
        <q-btn icon="add" color="primary" @click="dialog = true">
          เพิ่มสมาชิก
        </q-btn>
      </div>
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

            <q-select filled v-model="gender" :options="genderOption" label="เพศ *" emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'กรุณาระบุสถานะเพศ']" />

            <q-input filled type="number" v-model.number="point" label="แต้มสะสม *" lazy-rules
              :rules="[val => val !== null || 'กรุณากรอกแต้มสะสม', val => val >= 0 || 'Member point must be 0 or more']" />

            <q-select v-if="id !== 0" filled v-model="status" :options="statusOption" label="สถานะสมาชิก *" emit-value
              map-options lazy-rules :rules="[(val) => !!val || 'กรุณาระบุสถานะสมาชิก']" />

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

    <q-dialog v-model="confirm" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="signal_wifi_off" color="primary" text-color="white" />
          <span class="q-ml-sm">You are currently not connected to any network.</span>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-tzable :columns="columns" :rows="memberStore.members" :filter="filter" ::filterMethod="filterMembers"
      v-model:pagination="pagination" flat bordered class="my-sticky-header-table shadow-5" style="border-radius: 12px;"
      table-header-class="bg-primary text-white">
      <!-- <q-table :columns="columns" :rows="memberStore.members" :filter="filter" ::filterMethod="filterMembers"> -->

      <template v-slot:body-cell-status="{ row }">
        <q-td align="center">
          <q-chip :color="row.status === 'เป็นสมาชิก' ? 'green' : 'grey'" text-color="white" dense>
            {{ row.status }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-operation="{ row }">
        <q-td align="center">
          <q-btn flat icon="edit" @click="edit(row)" />
          <q-btn flat icon="delete" @click="confirmDelete(row)" />
        </q-td>
      </template>

    </q-tzable>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar, type QForm, type QTableColumn } from 'quasar';
import { useMemberStore } from '../stores/member-store';
import type { Member } from '../Models';

const dialog = ref(false)
const $q = useQuasar()
// const rowToDelete = ref<Member | null>(null) //Delete Member
const confirm = ref(false)
const filter = ref('')
const form = ref<QForm | null>(null)
const genderOption = [
  { label: 'ชาย', value: 'ชาย' },
  { label: 'หญิง', value: 'หญิง' },
];
const statusOption = [
  { label: 'เป็นสมาชิก', value: 'เป็นสมาชิก' },
  { label: 'สิ้นสุดสมาชิก', value: 'สิ้นสุดสมาชิก' },
];
const columns: QTableColumn[] = [
  {
    name: 'id',
    label: 'รหัสสมาชิก',
    field: 'id',
    align: 'center',
    sortable: true,
  }, {
    name: 'name',
    label: 'ชื่อ',
    field: 'name',
    align: 'center',
  }, {
    name: 'phone',
    label: 'เบอร์โทรศัพท์',
    field: 'phone',
    align: 'center',
  }, {
    name: 'gender',
    label: 'เพศ',
    field: 'gender',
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
  }, {
    name: 'status',
    label: 'สถานะการเป็นสมาชิก',
    field: 'status',
    align: 'center',
  }, {
    name: 'operation',
    label: ' ',
    field: 'operation',
    align: 'center',
    style: 'width: 90px',
    headerStyle: 'width: 90px'
  }
]
const memberStore = useMemberStore()
const id = ref(0)
const name = ref('')
const gender = ref('')
const phone = ref('')
const point = ref(0)
const register = ref()
const status = ref('เป็นสมาชิก')

function onSubmit() {
  if (id.value === 0) {
    memberStore.addMember({ id: id.value, name: name.value, gender: gender.value, phone: phone.value, point: point.value, register: register.value, status: status.value })
  } else {
    memberStore.updateMember({ id: id.value, name: name.value, gender: gender.value, phone: phone.value, point: point.value, register: register.value, status: status.value })
  }
  dialog.value = false
  onReset()
}

//  function save () {
//   void form.value?.validate().then((success)=>{
//     if(success){
//       if(id.value===0){
//     memberStore.addMember({id:id.value,name:name.value,phone:phone.value,point:point.value,status:'active'})
//   } else{
//     memberStore.updateMember({id:id.value,name:name.value,phone:phone.value,point:point.value,status:'active'})
//   }
//   dialog.value=false
//   onReset()
//     }
//   })
// }

// function reset(){
//   form.value?.resetValidation()
//   id.value=0
//   name.value=''
//   phone.value = ''
//   point.value=0
//   dialog.value=false
// }

function onReset() {
  id.value = 0
  name.value = ''
  gender.value = ''
  phone.value = ''
  point.value = 0
  register.value = ''
  status.value = 'เป็นสมาชิก'
  dialog.value = false
}

function edit(row: Member) {
  id.value = row.id
  name.value = row.name
  gender.value = row.gender
  phone.value = row.phone
  point.value = row.point
  register.value = row.register
  status.value = row.status
  dialog.value = true
}

// function openConfirm(row: Member) {
//   rowToDelete.value = row
//   confirm.value = true
// }

// function remove(row: Member) {
//   memberStore.deleteMember(row)
// }

function confirmDelete(row: Member) {
  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `ต้องการลบสมาชิก "${row.phone}" ใช่หรือไม่?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    memberStore.deleteMember(row)
  }).onCancel(() => {
    // console.log('>>>> Cancel')
  })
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
:deep(.q-table__card) {
  overflow: hidden;
}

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

.searchBar {
  width: 450px;
  border-radius: 999px;
}
</style>
