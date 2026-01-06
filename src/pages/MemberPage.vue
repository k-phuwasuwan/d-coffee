<template>
  <q-page padding>
    <div class="row justify-end"><q-btn icon="add" flat @click="dialog = true"></q-btn></div>
    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ id === 0 ? 'Add Member' : 'Edit Member' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">

            <q-input filled v-model="name" label="Member name *" lazy-rules
              :rules="[val => val && val.length > 0 || 'Please enter member name']" />

            <q-input filled v-model="phone" label="Member phone *" lazy-rules :rules="[
              val => val !== null && val !== '' || 'Please enter member phone',
            ]" />
            <q-input filled type="number" v-model.number="point" label="Member point *" lazy-rules
              :rules="[val => val !== null || 'Please enter member point', val => val >= 0 || 'Member point must be 0 or more']" />
            <q-select filled v-model="status" :options="statusOption" label="Member status *" emit-value map-options
              lazy-rules :rules="[(val) => !!val || 'Please select member status']" />

            <div>
              <q-btn label="Submit" type="submit" color="primary" />
              <q-btn label="Cancel" type="reset" color="primary" flat class="q-ml-sm" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
    <q-table :columns="columns" :rows="memberStore.members">
      <template v-slot:body-cell-operation="{ row }">
        <q-td>
          <q-btn flat icon="edit" @click="edit(row)"></q-btn>
          <q-btn flat icon="delete" @click="remove(row)"></q-btn>
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>

<script setup lang="ts">
import { type Member } from 'src/Models';
import { ref } from 'vue';
import { type QForm, type QTableColumn } from 'quasar';
import { useMemberStore } from 'src/stores/member-store';

const dialog = ref(false)
const form = ref<QForm | null>(null)
const statusOption = [
  { label: 'Active', value: 'Active' },
  { label: 'In-Active', value: 'In-Active' },
];
const columns: QTableColumn[] = [
  {
    name: 'id',
    label: 'ID',
    field: 'id',
    align: 'center',
    sortable: true,
  }, {
    name: 'name',
    label: 'Name',
    field: 'name',
    align: 'center',
  }, {
    name: 'phone',
    label: 'Phone Number',
    field: 'phone',
    align: 'center',
  }, {
    name: 'point',
    label: 'Points',
    field: 'point',
    align: 'center',
  }, {
    name: 'status',
    label: 'Member Status',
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
const phone = ref('')
const point = ref(0)
const status = ref<'Active' | 'In-Active'>('Active')

function onSubmit() {
  if (id.value === 0) {
    memberStore.addMember({ id: id.value, name: name.value, phone: phone.value, point: point.value, status: status.value })
  } else {
    memberStore.updateMember({ id: id.value, name: name.value, phone: phone.value, point: point.value, status: status.value })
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
  phone.value = ''
  point.value = 0
  status.value = 'Active'
  dialog.value = false
}

function edit(row: Member) {
  id.value = row.id
  name.value = row.name
  phone.value = row.phone
  point.value = row.point
  status.value = row.status
  dialog.value = true
}
function remove(row: Member) {
  memberStore.deleteMember(row)
}
</script>
