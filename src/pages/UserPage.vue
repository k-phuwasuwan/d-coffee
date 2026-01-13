<template>
  <!-- start page -->
  <q-page padding>
    <!-- start search bar -->
    <div class="top-section">
      <q-input class="searchBar" rounded outlined v-model="stockStore.filter" dense debounce="300"
        placeholder="ค้นหาชื่อพนักงาน">
        <template #append><q-icon name="search" /></template>
      </q-input>
      <div class="row_justify-end"><q-btn icon="add" @click="dialog = true">เพิ่มพนักงาน</q-btn></div>
    </div>
    <!-- end search bar -->

    <!-- start dialog -->
    <q-dialog v-model="dialog" persistent>
      <!-- start card dialog -->
      <q-card style="min-width: 350px">

        <!-- start title dialog add , edit -->
        <q-card-section>
          <div class="text-h6">{{ id == 0 ? 'เพิ่มพนักงาน' : 'แก้ไขพนักงาน' }}</div>
        </q-card-section>
        <!-- start title dialog add , edit -->

        <!-- start card add , edit -->
        <q-card-section class="q-pt-none">
          <!-- start form -->
          <q-form ref="form" @submit="onSubmit" @reset="onReset" class="q-gutter-md">

            <!-- start choose avatar -->
            <div class="row justify-center q-mb-md">
              <div class="column items-center">
                <q-avatar size="100px" class="q-mb-sm shadow-2">
                  <q-img v-if="avatarString" :src="avatarString" style="height: 100%; width: 100%" fit="cover" />
                  <q-icon v-else name="person" size="80px" color="grey-4" />
                </q-avatar>

                <q-file filled dense v-model="avatarFile" label="เลือกรูปโปรไฟล์ (.png)" accept=".png"
                  style="max-width: 250px" @update:model-value="onFileSelected">
                  <template v-slot:prepend>
                    <q-icon name="cloud_upload" />
                  </template>
                </q-file>
              </div>
            </div>
            <!-- end choose avatar -->

            <!-- start input name -->
            <q-input filled v-model="name" label="ชื่อพนักงาน :" lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกชื่อพนักงาน']" />
            <!-- end input name -->

            <!-- start input email -->
            <q-input filled v-model="email" label="อีเมล :" lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกอีเมล']" />
            <!-- end input email -->

            <!-- start input password -->
            <q-input filled type="password" v-model="password" label="รหัสผ่าน :" lazy-rules
              :rules="[(val) => (val !== null && val !== '') || 'โปรดกรอกรหัสผ่าน']" />
            <!-- end input password -->

            <!-- start input telephone -->
            <q-input filled v-model="telephone" label="เบอร์โทรศัพท์ :" lazy-rules
              :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกเบอร์โทรศัพท์']" />
            <!-- end input telephone -->

            <!-- start role -->
            <q-select filled v-model="role" :options="roleOptions" label="ตำแหน่ง :" emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'โปรดเลือกตำแหน่งพนักงาน']" />
            <!-- end role -->

            <!-- start salary -->
            <q-input filled v-model="salary" label="เงินเดือน :" emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'โปรดกรอกเงินเดือนพนักงาน']" />
            <!-- end salary -->

            <!-- start status -->
            <q-select filled v-model="status" :options="statusOptions" label="สถานะ :" emit-value map-options lazy-rules
              :rules="[(val) => !!val || 'โปรดเลือกสถานะพนักงาน']" />
            <!-- end status -->

            <!-- start icon -->
            <q-card-actions align="right" class="text-primary">
              <q-btn style="color:firebrick;" flat label="Cancel" type="reset" @click="reset" />
              <q-btn flat label="Submit" @click="save" />
            </q-card-actions>
            <!-- end icon -->

          </q-form>
          <!-- start form -->
        </q-card-section>
        <!-- end card add , edit -->
      </q-card>
      <!-- end card dialog -->
    </q-dialog>
    <!-- end dialog -->

    <!-- start table -->
    <q-table dense :columns="columns" :rows="userStore.users" :filter="stockStore.filter"
      table-header-class="bg-primary text-white" :filter-method="stockStore.filterByName"
      v-model:pagination="stockStore.pagination" :rows-per-page-options="[0]" style="height: 500px;" row-key="id">

      <!-- start template dropdown -->
      <template v-slot:body="props">
        <!-- start tr table -->
        <q-tr :props="props">
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            <!-- start operation dropdown , condition -->
            <template v-if="col.name === 'expand'">
              <q-btn dense round flat :icon="expanded.has(props.row.id) ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
                @click.stop="toggle(props.row.id)" />
            </template>
            <!-- end operation dropdown , condition -->

            <!-- start operation edit -->
            <template v-else-if="col.name === 'operation'">
              <q-btn flat icon="edit" color="" @click="edit(props.row)"></q-btn>
            </template>
            <!-- end operation edit -->

            <!-- start output table dropdown -->
            <template v-else>
              {{ col.value }}
            </template>
            <!-- end output table dropdown -->
          </q-td>
          <!-- end tr table -->
        </q-tr>
        <!-- end tr table -->

        <!-- start dropdown table -->
        <q-tr v-if="expanded.has(props.row.id)" :props="props">
          <!-- start td table -->
          <q-td :colspan="columns.length" class="bg-grey-2">
            <!-- start class dropdown table -->
            <!-- <div class="row q-pa-sm item-start q-gutter-md"> -->
            <div class="row q-pa-sm justify-center q-gutter-md">
              <!-- start card data  -->
              <q-card flat bordered class="col-12 col-md-5">
                <!-- start box data -->
                <q-card-section>
                  <!-- start box data (title) -->
                  <div class="text-subtitle1 text-weight-bold">ข้อมูลพนักงาน</div>

                  <!-- end box data (title) -->
                  <q-separator class="q-my-sm" />
                  <!-- start box data (detail) -->
                  <!-- start avatar -->
                  <div class="row items-center q-mb-md">
                    <q-avatar size="70px" class="shadow-1 q-mr-md">
                      <q-img v-if="props.row.avatar" :src="props.row.avatar" style="height: 100%" fit="cover" />
                      <q-icon v-else name="person" size="50px" color="grey-4" class="bg-grey-2" style="height: 100%; width: 100%" />
                    </q-avatar>
                  </div>
                  <!-- end avatar -->
                  <div><strong>ID : </strong> {{ props.row.id }}</div>
                  <div><strong>Name : </strong> {{ props.row.name }}</div>
                  <div><strong>Email : </strong> {{ props.row.email }}</div>
                  <div><strong>Phone : </strong> {{ props.row.telephone }}</div>
                  <div><strong>Salary : </strong> {{ props.row.salary }}</div>
                  <!-- end box data (detail) -->
                </q-card-section>
                <!-- end  box date -->
              </q-card>
              <!-- end card data -->

              <!-- start card status -->
              <q-card flat bordered class="col-12 col-md-5">
                <!-- start box status -->
                <q-card-section>
                  <!-- start box status (title) -->
                  <div class="text-subtitle1 text-weight-bold">สถานะ</div>
                  <!-- end class status title) -->
                  <q-separator class="q-my-sm" />
                  <!-- start box status (detail) -->
                  <div>
                    <strong>Role : </strong>
                    <q-chip size="sm" color="blue-2">{{ props.row.role }}</q-chip>
                  </div>
                  <div>
                    <strong>Status : </strong>
                    <!-- start chip status -->
                    <q-chip size="sm" :color="props.row.status === 'Working' ? 'positive' : 'negative'"
                      text-color="white">
                      {{ props.row.status }}
                    </q-chip>
                    <!-- end chip status -->
                  </div>
                  <!-- end box status (detail) -->
                </q-card-section>
                <!-- end box status -->
              </q-card>
              <!-- end card status -->
            </div>
            <!-- end class dropdown table -->
          </q-td>
          <!-- end td table -->
        </q-tr>
        <!-- end dropdown table -->
      </template>
      <!-- end template dropdown -->

    </q-table>
    <!-- end table -->

  </q-page>
  <!-- end page -->
</template>

<script setup lang="ts">
import { type User } from 'src/Models';
import { ref } from 'vue';
import { useQuasar, type QForm, type QTableColumn } from 'quasar';
import { useUserStore } from 'src/stores/user-store';
import { useStockStore } from 'src/stores/stockStore';

const stockStore = useStockStore();
const userStore = useUserStore();
const $q = useQuasar();
const avatarFile = ref<File | null>(null);
const avatarString = ref('');

const dialog = ref(false);
const form = ref<QForm | null>(null);

const expanded = ref(new Set<number>());

function toggle(id: number) {
  const s = expanded.value;
  if (s.has(id)) s.delete(id);
  else s.add(id);
  expanded.value = new Set([...s]);
}

const columns: QTableColumn[] = [
  {
    name: 'expand',
    label: '',
    field: 'id',
    align: 'left',
    style: 'width: 50px'
  },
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
    align: 'center'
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
    name: 'salary',
    label: 'เงินเดือน',
    field: 'salary',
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
    label: 'จัดการ',
    field: 'operation',
    align: 'center',
  },
];

function onFileSelected(file: File) {
  if (!file) {
    avatarString.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    $q.notify({
      type: 'negative',
      message: 'รูปภาพต้องมีขนาดไม่เกิน 2MB'
    });
    avatarFile.value = null;
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    avatarString.value = e.target?.result as string || '';
  };
  reader.readAsDataURL(file);
}

const id = ref(0);
const name = ref('');
const email = ref('');
const password = ref('');
const telephone = ref('');
const role = ref('');
const salary = ref(0);
const status = ref('');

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

function edit(row: User) {
  id.value = row.id;
  name.value = row.name;
  email.value = row.email;
  password.value = row.password;
  telephone.value = row.telephone;
  role.value = row.role;
  salary.value = row.salary;
  status.value = row.status
  avatarString.value = row.avatar || '';
  dialog.value = true;
}

// function remove(row: User) {
//   userStore.deleteUser(row);
// }

function onSubmit() {
  save();
}

function save() {
  form.value
    ?.validate()
    .then((success) => {
      if (success) {
        const userData: User = {
          id: id.value,
          name: name.value,
          email: email.value,
          password: password.value,
          telephone: telephone.value,
          role: role.value,
          salary: salary.value,
          status: status.value,
          avatar: avatarString.value,
        };

        if (id.value === 0) {
          userStore.addUser(userData);
        } else {
          userStore.updateUser(userData);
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
  onReset();
}

function onReset() {
  form.value?.resetValidation();
  id.value = 0;
  name.value = '';
  email.value = '';
  password.value = '';
  telephone.value = '';
  role.value = '';
  salary.value = 0;
  status.value = '';
  avatarFile.value = null;
  avatarString.value = '';
  dialog.value = false;
}
</script>

<style scoped>
.top-section {
  display: flex;
  max-width: auto;
  justify-content: center;
  margin-bottom: 20px;
}

.searchBar {
  width: 450px;
  display: flex;
}

.row_justify-end {
  margin-left: auto;
  width: 150px;
  height: 20px;
}
</style>