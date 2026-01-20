<template>
  <!-- start page -->
  <q-page padding style="background-color: #e2cfac">
    <!-- start box menu -->
    <div class="q-mb-lg q-pa-md rounded-borders shadow-1 page-header">
      <!-- start box  text user name , search bar , add button -->
      <div class="row items-center q-mb-md justify-between">
        <!-- start text user name -->
        <div class="col-12 col-md-5">
          <div class="row items-center">
            <q-icon name="assignment_ind" size="35px" class="q-mr-md text-brown-8" />
            <div>
              <div class="page-title">ข้อมูลพนักงาน</div>
              <div class="page-subtitle">จัดการข้อมูลพนักงานในร้าน D-Coffee</div>
            </div>
          </div>
        </div>
        <!-- end text user name  -->

        <!-- start box search bar , add button -->
        <div class="col-12 col-md-5 text-right row justify-end q-gutter-sm">
          <!-- start search bar -->
          <q-input outlined dense rounded class="" style="min-width: 200px;" color="brown-7" v-model="stockStore.filter" placeholder="ค้นหาชื่อพนักงาน">
            <template v-slot:prepend><q-icon name="search" /></template>
          </q-input>
          <!-- end search bar -->

          <!-- start add button -->
          <q-btn style="background-color: #6f4e37; color: white;" icon="add" label="เพิ่มพนักงาน" unelevated rounded @click="dialog = true" />
          <!-- end add button -->
        </div>
        <!-- end box search bar , add button -->
      </div>
      <!-- end box user name , search bar , add button -->

      <q-separator class="q-mb-md" /> <!-- ------------------------------------------ -->

      <!-- start box role filter , status filter -->
      <div class="row q-col-gutter-md items-center">
        <!-- start box role -->
        <div class="col-12 col-md-auto">
          <q-icon name="filter_alt" color="" class="q-mr-sm" size="xs" />
          <span class="text-black q-mr-sm text-caption text-weight-bold">ตำแหน่ง : </span>
          <q-btn-toggle v-model="filterRole" rounded unelevated toggle-color="brown-7" color="grey-3"
            text-color="grey-8" :options="[
              { label: 'Total', value: null },
              { label: 'Manager', value: 'Manager' },
              { label: 'Supervisor', value: 'Supervisor' },
              { label: 'Employee', value: 'Employee' }
            ]" size="sm" />
        </div>
        <!-- end box role -->

        <!-- start box status -->
        <div class="col-12 col-md-auto">
          <span class="text-black q-mr-sm text-caption text-weight-bold">สถานะ : </span>
          <q-btn-toggle v-model="filterStatus" rounded unelevated toggle-color="brown-7" color="grey-3"
            text-color="grey-8" :options="[
              { label: 'Total', value: null },
              { label: 'Working', value: 'Working' },
              { label: 'Lay off', value: 'Lay off' },
              { label: 'Terminated', value: 'Terminated' }
            ]" size="sm" />
        </div>
        <!-- end box status -->

        <!-- start reset filter -->
        <div class="col-12 col-md text-right" v-if="filterRole || filterStatus">
          <q-btn flat dense color="negative" icon="restart_alt" label="ล้างตัวกรอง" @click="resetFilters" size="sm" />
        </div>
        <!-- end reset filter -->

      </div>
      <!-- end box role filter , status filter -->
    </div>
    <!-- end box menu -->

    <!-- start dialog add user  -->
    <q-dialog v-model="dialog" persistent transition-show="scale" transition-hide="scale">
      <!-- start card dialog -->
      <q-card style="width: 600px; max-width: 90vw;">
        <!-- start title dialog add , edit -->
        <q-card-section class="row items-center" style="background-color: #6f4e37; color: white;">
          <div class="text-h6 text-weight-bold">
            {{ id == 0 ? 'เพิ่มพนักงานใหม่' : 'แก้ไขข้อมูลพนักงาน' }}
          </div>
          <q-space />
          <!-- start cancel dialog -->
          <q-btn icon="close" flat round dense v-close-popup text-color="white" />
          <!-- end cancel dialog -->
        </q-card-section>
        <!-- end title dialog add , edit -->

        <!-- <q-separator class="q-my-md" /> -->

        <!-- start card add , edit -->
        <q-card-section class="q-px-lg">
          <!-- start form -->
          <q-form ref="form" @submit="onSubmit" @reset="onReset">
            <!-- start choose avatar -->
            <div class="row justify-center q-mb-md">
              <!-- start box show avatar , file avatar name -->
              <div class="column items-center">
                <!-- start show avatar -->
                <q-avatar size="100px" class="q-mb-sm shadow-2 bg-grey-2">
                  <q-img v-if="avatarString && avatarString !== '#'" :src="avatarString"
                    style="height: 100%; width: 100%" fit="cover" />
                  <q-icon v-else name="person" size="80px" color="grey-5" />
                </q-avatar>
                <!-- end show avatar -->

                <!-- start file avatar name -->
                <q-file outlined dense rounded v-model="avatarFile" label="เลือกรูปโปรไฟล์" accept="image/*"
                  style="width: 200px" @update:model-value="onFileSelected" class="q-mt-xs">
                  <template v-slot:prepend>
                    <q-icon name="cloud_upload" size="xs" />
                  </template>
                </q-file>
                <!-- end file avatar name -->
              </div>
              <!-- end box show avatar , file avatar name -->
            </div>
            <!-- end choose avatar -->

            <!-- start user form -->
            <div class="row q-col-gutter-md q-mt-md">

              <!-- start user form left -->
              <div class="col-12 col-sm-6">
                <q-input outlined dense v-model="name" label="ชื่อพนักงาน" lazy-rules
                  :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกชื่อพนักงาน']">
                  <template v-slot:prepend><q-icon name="badge" color="brown" /></template>
                </q-input>

                <q-input outlined dense type="password" v-model="password" label="รหัสผ่าน" lazy-rules
                  :rules="[(val) => (val !== null && val !== '') || 'โปรดกรอกรหัสผ่าน']">
                  <template v-slot:prepend><q-icon name="lock" color="brown" /></template>
                </q-input>

                <q-select outlined dense v-model="role" :options="roleOptions" label="ตำแหน่ง" emit-value map-options
                  lazy-rules :rules="[(val) => !!val || 'โปรดเลือกตำแหน่งพนักงาน']">
                  <template v-slot:prepend><q-icon name="work" color="brown" /></template>
                </q-select>
              </div>
              <!-- end user form left -->

              <!-- start user form right -->
              <div class="col-12 col-sm-6">
                <q-input outlined dense v-model="email" label="อีเมล" lazy-rules
                  :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกอีเมล']">
                  <template v-slot:prepend><q-icon name="email" color="brown" /></template>
                </q-input>

                <q-input outlined dense v-model="telephone" label="เบอร์โทรศัพท์" mask="###-#######" lazy-rules
                  :rules="[(val) => (val && val.length > 0) || 'โปรดกรอกเบอร์โทรศัพท์']">
                  <template v-slot:prepend><q-icon name="phone" color="brown" /></template>
                </q-input>

                <q-input outlined dense type="number" v-model="salary" label="เงินเดือน" lazy-rules
                  :rules="[(val) => !!val || 'โปรดกรอกเงินเดือนพนักงาน']">
                  <template v-slot:prepend><q-icon name="payments" color="brown" /></template>
                </q-input>
              </div>
              <!-- end user form right -->

              <!-- start status option -->
              <div class="col-12">
                <q-select outlined dense v-model="status" :options="statusOptions" label="สถานะการทำงาน" emit-value
                  map-options lazy-rules :rules="[(val) => !!val || 'โปรดเลือกสถานะพนักงาน']">
                  <template v-slot:prepend><q-icon name="toggle_on" color="brown" /></template>
                  <template v-slot:option="scope">
                    <q-item v-bind="scope.itemProps">
                      <q-item-section>
                        <q-item-label>{{ scope.opt.label }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </template>
                </q-select>
              </div>
              <!-- end status option -->
            </div>
            <!-- end user form -->

            <!-- start button cancel , summit -->
            <q-card-actions align="right" class="bg-grey-1">
              <q-btn flat label="ยกเลิก" color="brown-8" v-close-popup @click="reset" />
              <q-btn unelevated label="บันทึกข้อมูล" style="background-color: #6f4e37; color: white;" @click="save" />
            </q-card-actions>
            <!-- end button cancel , summit -->
          </q-form>
          <!-- end form -->
        </q-card-section>
        <!-- end card add , edit -->
      </q-card>
      <!-- end card dialog -->
    </q-dialog>
    <!-- end dialog add user -->

    <!-- start table -->
    <q-table flat bordered style="border-radius: 18px; overflow: hidden;"
      table-header-style="background-color: #6f4e37; color: white;"
      :columns="columns" :rows="filteredUsers" :filter="stockStore.filter"
      :filter-method="stockStore.filterByName"
      v-model:pagination="stockStore.pagination" :rows-per-page-options="[0]" row-key="id">

      <!-- start template dropdown -->
      <template v-slot:body="props">
        <!-- start tr table -->
        <!-- class="hover-effect" เผื่อไว้ใช้เปลี่ยนสีตารางตอนชี้ -->
        <q-tr :props="props">
          <q-td v-for="col in props.cols" :key="col.name" :props="props" class="text-black">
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
          <q-td :colspan="columns.length" class="bg-grey-3">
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
                      <q-img v-if="props.row.avatar && props.row.avatar !== '#'" :src="props.row.avatar"
                        style="height: 100%" fit="cover" />
                      <q-icon v-else name="person" size="50px" color="grey-4" class="bg-grey-2"
                        style="height: 100%; width: 100%" />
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
                    <q-chip size="sm" class="text-weight-bold" color="blue-2" text-color="blue-9">{{ props.row.role }}</q-chip>
                  </div>
                  <div>
                    <strong>Status : </strong>
                    <!-- start chip status -->
                    <q-chip size="sm" :color="props.row.status === 'Working' ? 'green-2' : 'red-1'"
                      :text-color="props.row.status === 'Working' ? 'green-9' : 'red-9'" class="text-weight-bold">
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
import { ref, computed } from 'vue';
import { useQuasar, type QForm, type QTableColumn } from 'quasar';
import { useUserStore } from 'src/stores/user-store';
import { useStockStore } from 'src/stores/stockStore';
import { useAuthStore } from 'src/stores/authStore';

const authStore = useAuthStore();
const stockStore = useStockStore();
const userStore = useUserStore();
const $q = useQuasar();
const avatarFile = ref<File | null>(null);
const avatarString = ref('');

const filterRole = ref<string | null>(null);
const filterStatus = ref<string | null>(null);

const dialog = ref(false);
const form = ref<QForm | null>(null);

const expanded = ref(new Set<number>());

function toggle(id: number) {
  const s = expanded.value;
  if (s.has(id)) s.delete(id);
  else s.add(id);
  expanded.value = new Set([...s]);
}

// start func filter user
const filteredUsers = computed(() => {

  let result = userStore.users;
  // start name filter
  if (stockStore.filter) {
    const term = stockStore.filter.toLowerCase();
    result = result.filter(u => u.name.toLowerCase().includes(term));
  }
  // end name filter

  // start role filter
  if (filterRole.value) {
    result = result.filter(u => u.role === filterRole.value);
  }
  // end role filter


  // start status filter
  if (filterStatus.value) {
    result = result.filter(u => u.status === filterStatus.value);
  }
  // end status filter

  return result;
});
// end func filter user

// start reset filter
function resetFilters() {
  filterRole.value = null;
  filterStatus.value = null;
  stockStore.filter = '';
}
// end reset filter

// start column table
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
    label: '',
    field: 'operation',
    align: 'center',
  },
];
// end column table

// start choose file
function onFileSelected(file: File) {
  // start condition file != string
  if (!file) {
    avatarString.value = '';
    return;
  }
  // end condition file != string

  // start avatar size
  if (file.size > 2 * 1024 * 1024) {
    $q.notify({
      type: 'negative',
      message: 'รูปภาพต้องมีขนาดไม่เกิน 2MB'
    });
    avatarFile.value = null;
    return;
  }
  // end avatar size

  // start read file
  const reader = new FileReader();
  reader.onload = (e) => {
    avatarString.value = e.target?.result as string;
  };
  reader.readAsDataURL(file);
  // end read file
}
// end choose file

const id = ref(0);
const name = ref('');
const email = ref('');
const password = ref('');
const telephone = ref('');
const role = ref('');
const salary = ref(0);
const status = ref('');

// start role option
const roleOptions = [
  { label: 'Manager', value: 'Manager' },
  { label: 'Supervisor', value: 'Supervisor' },
  { label: 'Employee', value: 'Employee' },
];
// end role option

// start status option
const statusOptions = [
  { label: 'Working', value: 'Working' },
  { label: 'Lay off', value: 'Lay off' },
  { label: 'Terminated', value: 'Terminated' },
];
// end status option

// start edit user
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
// end edit user

// start button summit
function onSubmit() {
  save();
}
// end button summit

// start func save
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
          if (userData.id === authStore.user?.id) {
            authStore.user = { ...userData };
          }
        }
        dialog.value = false;
        onReset();
      }
    })
    .catch((err) => {
      console.error('Validation error:', err);
    });
}
// end func save

// start button cancel
function reset() {
  onReset();
}
// end button cancel

// start func onreset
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
// end func onreset
</script>

<style scoped>
/* .hover-effect {
  transition: background-color 0.3s;

}

.hover-effect:hover {
  background-color: #f5f5f5 !important;

} */

.page-header {
  padding: 18px 24px;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffaf5, #f3e7d7);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: #4b2e1f;
}

.page-subtitle {
  font-size: 14px;
  color: #8a6d55;
  margin-top: 2px;
}

:deep(.q-field--outlined .q-field__control::before) {
  border-color: #6f4e37;
  background-color: white;
  border-width: 2px;
}
</style>
