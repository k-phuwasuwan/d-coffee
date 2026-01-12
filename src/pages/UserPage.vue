<template>
  <q-page padding>
    <div class="top-section">
      <q-input class="searchBar" rounded outlined v-model="stockStore.filter" dense debounce="300"
        placeholder="ค้นหาชื่อพนักงาน">
        <template #append><q-icon name="search" /></template>
      </q-input>
      <div class="row_justify-end"><q-btn icon="add" @click="dialog = true">เพิ่มพนักงาน</q-btn></div>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ id == 0 ? 'เพิ่มพนักงาน' : 'แก้ไขพนักงาน' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">

            <q-input filled v-model="name" label="ชื่อพนักงาน : " lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดใส่ชื่อพนักงาน']" />

            <q-input filled v-model="email" label="อีเมล : " lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดใส่อีเมล']" />

            <q-input filled type="password" v-model="password" label="รหัสผ่าน : " lazy-rules
              :rules="[(val) => (val !== null && val !== '') || 'โปรดใส่รหัสผ่าน']" />

            <q-input filled v-model="telephone" label="เบอร์โทรศัพท์ : " lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดใส่เบอร์โทรศัพท์']" />

            <q-select filled v-model="role" :options="roleOptions" label="ตำแหน่ง : " emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'โปรดเลือกตำแหน่งพนักงาน']" />

            <q-select filled v-model="status" :options="statusOptions" label="สถานะ : " emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'โปรดเลือกสถานะพนักงาน']" />

            <q-card-actions align="right" class="text-primary">
              <q-btn style="color:firebrick;" flat label="Cancel" type="reset" @click="reset" />
              <q-btn flat label="Summit" @click="save" />
            </q-card-actions>

          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-table dense :columns="columns" :rows="userStore.users" :filter="stockStore.filter"
      table-header-class="bg-primary" :filter-method="stockStore.filterByName"
      v-model:pagination="stockStore.pagination" :rows-per-page-options="[0]" style="height: 500px;">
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
import { type User } from 'src/Models';
import { ref } from 'vue';
import { type QForm, type QTableColumn } from 'quasar';
import { useUserStore } from 'src/stores/user-store';
import { useStockStore } from 'src/stores/stockStore';
const stockStore = useStockStore();
const dialog = ref(false);
const form = ref<QForm | null>(null);
const columns: QTableColumn[] = [
  {
    name: 'id',
    label: 'Id',
    field: 'id',
    align: 'center',
    sortable: true,
  },
  {
    name: 'name',
    label: 'ชื่อพนักงาน',
    field: 'name',
    align: 'center',
  },
  {
    name: 'email',
    label: 'อีเมล',
    field: 'email',
    align: 'center',
  },
  {
    name: 'password',
    label: 'รหัสผ่าน',
    field: 'password',
    align: 'center',
  },
  {
    name: 'telephone',
    label: 'เบอร์โทรศัพท์',
    field: 'telephone',
    align: 'center',
  },
  {
    name: 'role',
    label: 'ตำแหน่ง',
    field: 'role',
    align: 'center',
  },
  {
    name: 'status',
    label: 'สถานะ',
    field: 'status',
    align: 'center',
  },
  {
    name: 'operation',
    label: '',
    field: 'operation',
    align: 'center',
  },
];
const userStore = useUserStore();
const id = ref(0);
const name = ref('');
const email = ref('');
const password = ref('');
const telephone = ref('');
const role = ref('');
const status = ref('');

function edit(row: User) {
  id.value = row.id;
  name.value = row.name;
  email.value = row.email;
  password.value = row.password;
  telephone.value = row.telephone;
  role.value = row.role;
  status.value = row.status
  dialog.value = true;
}

function remove(row: User) {
  userStore.deleteUser(row);
}

const roleOptions = [
  { label: 'Manager', value: 'manager' },
  { label: 'Supervisor', value: 'supervisor' },
  { label: 'Employee', value: 'employee' },
];

const statusOptions = [
  { label: 'Working', value: 'Working' },
  { label: 'Lay off', value: 'Lay off' },
  { label: 'Terminated', value: 'terminated' },
];

function onSubmit() {
  if (id.value === 0) {
    userStore.addUser({
      id: id.value,
      name: name.value,
      email: email.value,
      password: password.value,
      telephone: telephone.value,
      role: role.value,
      status: status.value,
    });
  } else {
    userStore.updateUser({
      id: id.value,
      name: name.value,
      email: email.value,
      password: password.value,
      telephone: telephone.value,
      role: role.value,
      status: status.value,
    });
  }
  dialog.value = false;
  onReset();
}

function save() {
  form.value
    ?.validate()
    .then((success) => {
      if (success) {
        if (id.value === 0) {
          userStore.addUser({
            id: id.value,
            name: name.value,
            email: email.value,
            password: password.value,
            telephone: telephone.value,
            role: role.value,
            status: status.value,
          });
        } else {
          userStore.updateUser({
            id: id.value,
            name: name.value,
            email: email.value,
            password: password.value,
            telephone: telephone.value,
            role: role.value,
            status: status.value,
          });
        }
        dialog.value = false;
        onReset();
      }
    })
    .catch((err) => {
      console.error('Validation error:', err);
    });
}

function reset() {
  form.value?.resetValidation();
  id.value = 0;
  name.value = '';
  email.value = '';
  password.value = '';
  telephone.value = '';
  role.value = '';
  status.value = '';
  dialog.value = false;
}

function onReset() {
  id.value = 0;
  name.value = '';
  email.value = '';
  password.value = '';
  telephone.value = '';
  role.value = '';
  status.value = '';
  dialog.value = false;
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
