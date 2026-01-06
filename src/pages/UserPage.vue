<template>
  <q-page padding>
    <div class="row justify-end"><q-btn icon="add" flat @click="dialog = true"></q-btn></div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ id == 0 ? 'Add New User' : 'Edit User' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">
            <q-input
              filled
              v-model="email"
              label="Your email *"
              hint="Name and surname"
              lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'Please type something']"
            />

            <q-input
              filled
              type="password"
              v-model="password"
              label="Your Password *"
              lazy-rules
              :rules="[(val) => (val !== null && val !== '') || 'Please type your password']"
            />

            <q-select
              filled
              v-model="role"
              :options="roleOptions"
              label="Role *"
              emit-value
              map-options
              lazy-rules
              :rules="[(val) => !!val || 'Please select role']"
            />
            <q-card-actions align="right" class="text-primary">
              <q-btn flat label="Cancel" type="reset" color="black" @click="reset" />
              <q-btn label="Add" type="submit" color="green" @click="save" />
            </q-card-actions>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
    <q-table :columns="columns" :rows="userStore.users">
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
const dialog = ref(false);
const form = ref<QForm | null>(null);
const columns: QTableColumn[] = [
  {
    name: 'id',
    label: 'ID',
    field: 'id',
    align: 'center',
    sortable: true,
  },
  {
    name: 'email',
    label: 'email',
    field: 'email',
    align: 'center',
  },
  {
    name: 'password',
    label: 'password',
    field: 'password',
    align: 'center',
  },
  {
    name: 'role',
    label: 'role',
    field: 'role',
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
const email = ref('');
const password = ref('');
const role = ref('');

function edit(row: User) {
  id.value = row.id;
  email.value = row.email;
  password.value = row.password;
  role.value = row.role;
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

function onSubmit() {
  if (id.value === 0) {
    userStore.addUser({
      id: id.value,
      email: email.value,
      password: password.value,
      role: role.value,
    });
  } else {
    userStore.updateUser({
      id: id.value,
      email: email.value,
      password: password.value,
      role: role.value,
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
            email: email.value,
            password: password.value,
            role: role.value,
          });
        } else {
          userStore.updateUser({
            id: id.value,
            email: email.value,
            password: password.value,
            role: role.value,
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
  email.value = '';
  password.value = '';
  role.value = '';
  dialog.value = false;
}

function onReset() {
  id.value = 0;
  email.value = '';
  password.value = '';
  role.value = '';
  dialog.value = false;
}
</script>
