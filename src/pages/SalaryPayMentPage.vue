<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div class="row items-center">
        <q-icon name="account_balance" size="32px" class="header-icon q-mr-md" />
        <div class="page-header-text">
          <div class="page-title">การจ่ายเงินเดือน</div>
          <div class="page-description">
            จัดการและบันทึกรายการจ่ายเงินเดือนของพนักงาน
          </div>
        </div>

        <q-space />

        <q-btn icon="receipt_long" style="background-color:#6f4e37;color:white" label="เก็บบิลทั้งหมด"
          @click="openAllReceipt" />
      </div>
    </q-card>

    <!-- ===== TABLE ===== -->
    <q-card class="table-card">
      <q-card-section class="q-pa-none table-wrapper">
        <q-table :rows="salaryRows" :columns="columns" row-key="id" flat v-model:pagination="pagination"
          :rows-per-page-options="[0]" class="fixe-table shadow-5">

          <!-- ===== STATUS ===== -->
          <template v-slot:body-cell-status="props">
            <q-td align="center">
              <q-badge :color="props.row.paid ? 'green' : 'grey'">
                {{ props.row.paid ? 'ชำระแล้ว' : props.row.status }}
              </q-badge>
            </q-td>
          </template>

          <!-- ===== ACTION ===== -->
          <template v-slot:body-cell-action="props">
            <q-td align="center" style="width:140px">
              <div class="action-buttons">
                <q-btn label="PAY" color="brown" size="sm"
                  :disable="!isManager || props.row.paid || props.row.status !== 'Working'"
                  @click="openPayDialog(props.row)" />
                <q-btn icon="article" flat size="sm" @click="openReceipt(props.row)" />
              </div>
            </q-td>
          </template>

        </q-table>
      </q-card-section>
    </q-card>

    <!-- ===== Dialog ชำระเงิน ===== -->
    <q-dialog v-model="confirmDialog">
      <q-card style="min-width:420px">
        <q-card-section>
          <div class="text-h6">Payment Method</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedRow">
          <div class="q-mb-sm"><b>Name:</b> {{ selectedRow.name }}</div>
          <div class="q-mb-sm">
            <b>Net Salary:</b>
            ฿ {{ netSalary(selectedRow).toLocaleString() }}
          </div>

          <q-option-group v-model="paymentMethod" :options="paymentOptions" type="radio" inline color="brown" />

          <div v-if="paymentMethod === 'bank'">
            <q-input v-model.number="bankAccount" label="Bank Account" type="number" outlined />
            <q-input v-model.number="transferAmount" type="number" label="Amount" outlined class="q-mt-sm" readonly
              input-class="amount-strong" />

          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn label="Confirm" color="brown" :disable="!canConfirmPayment" @click="confirmPay" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="receiptDialog">
      <q-card class="receipt-card q-pa-lg">

        <div class="text-center q-mb-md">
          <q-avatar size="56px" class="q-mb-sm" text-color="brown-9">
            <q-icon name="coffee" size="50px" />
          </q-avatar>


          <div class="text-h6 text-weight-bold">D-Coffee</div>
          <div class="text-caption text-grey-8">
            ใบจ่ายเงินเดือนพนักงาน
          </div>
          <div class="text-caption text-grey-8">
            เลขที่บิล: {{ selectedRow?.id }} | วันที่ {{ selectedRow?.paydate }}
          </div>
        </div>

        <q-separator spaced />

        <q-card-section v-if="selectedRow" class="q-pt-none">
          <div class="row q-col-gutter-md q-mb-md">

            <div class="col-6">
              <div class="label">ชื่อพนักงาน</div>
              <div class="value">{{ selectedRow.name }}</div>
            </div>

            <div class="col-6">
              <div class="label">ตำแหน่ง</div>
              <div class="value">{{ selectedRow.role }}</div>
            </div>

            <div class="col-6">
              <div class="label">เดือนที่จ่าย</div>
              <div class="value">{{ payMonth }}</div>
            </div>

            <div class="col-6">
              <div class="label">ช่องทางการจ่าย</div>
              <q-badge v-if="selectedRow.method" :color="selectedRow.method === 'bank' ? 'green' : 'brown'" outline>
                {{ selectedRow.method === 'bank' ? 'โอนบัญชี' : 'เงินสด' }}
              </q-badge>

              <span v-else class="text-grey">
                ยังไม่ชำระ
              </span>

            </div>
          </div>

          <q-separator spaced />

          <q-list bordered class="rounded-borders">

            <q-item>
              <q-item-section>ค่าแรง</q-item-section>
              <q-item-section side>
                ฿ {{ selectedRow.baseSalary.toLocaleString() }}
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                OT ({{ selectedRow.otHours }} ชม.)
              </q-item-section>
              <q-item-section side>
                ฿ {{ (selectedRow.otHours * 100).toLocaleString() }}
              </q-item-section>
            </q-item>


            <q-separator />

            <!-- TOTAL -->
            <q-item class="bg-brown-1">
              <q-item-section class="text-weight-bold">
                ยอดสุทธิที่ได้รับ
              </q-item-section>
              <q-item-section side class="text-h5 text-brown text-weight-bold">
                ฿ {{ selectedRow.paidAmount.toLocaleString() }}
              </q-item-section>
            </q-item>

          </q-list>
        </q-card-section>


        <q-card-actions align="right">
          <q-btn flat label="ปิด" v-close-popup />
          <q-btn color="brown" label="พิมพ์บิล" icon="print" @click="printCurrentReceipt" />

        </q-card-actions>

      </q-card>
    </q-dialog>


    <!-- ===== รวมบิลทั้งหมด ===== -->
    <q-dialog v-model="allReceiptDialog">
      <q-card class="all-receipt-card">

        <q-card-section class="row items-center">
          <div class="text-h6">บิลเงินเดือนทั้งหมด (ชำระแล้ว)</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-separator />

        <q-card-section class="q-pa-none">
          <q-table flat bordered dense row-key="id" :rows="paidRows" :columns="allReceiptColumns" class="fixe-table">

            <!-- Action -->
            <template v-slot:body-cell-action="props">
              <q-td align="center">
                <div class="receipt-actions">
                  <q-btn icon="visibility" flat round size="sm" color="brown" @click="openReceipt(props.row)" />
                  <q-btn icon="print" flat round size="sm" color="brown" @click="printFromRow(props.row)" />
                </div>
              </q-td>
            </template>

          </q-table>
        </q-card-section>

        <q-separator />

        <q-card-section class="total-footer">
          รวมทั้งหมด: ฿ {{ totalPaidAmount.toLocaleString() }}
        </q-card-section>

      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuasar, type QTableColumn } from 'quasar'
import { useUserStore } from 'src/stores/user-store'
import { useSalaryStore, type SalaryRow } from 'src/stores/salaryStore'
import { useAttendanceStore } from 'src/stores/attendanceStore'
const attendanceStore = useAttendanceStore()
const $q = useQuasar()
const userStore = useUserStore()
const salaryStore = useSalaryStore()
const pagination = ref({
  sortBy: 'id',
  descending: false,
  page: 1,
  rowsPerPage: 0
})
const payMonth = computed(() => {
  if (!selectedRow.value?.paydate) return '-'
  const d = new Date(selectedRow.value.paydate)
  return d.toLocaleDateString('th-TH', {
    month: 'long',
    year: 'numeric'
  })
})

watch(
  () => userStore.users.map(u => ({
    id: u.id,
    salary: u.salary,
    status: u.status
  })),
  (users) => {
    salaryStore.init(
      users.map(u => ({
        id: u.id,
        name: userStore.users.find(x => x.id === u.id)!.name,
        role: userStore.users.find(x => x.id === u.id)!.role,
        salary: u.salary,
        status: u.status === 'Working' ? 'Working' : 'Terminated'
      }))
    )

    users.forEach(u => {
      const otHours = attendanceStore.getOtHoursByUser(u.id, '2026-01')
      salaryStore.updateOT(u.id, otHours)
    })
  },
  { immediate: true }
)





const currentUser = ref({ role: 'Manager' })
const isManager = computed(() => currentUser.value.role === 'Manager')

const salaryRows = computed(() => salaryStore.salaries)
const paidRows = computed(() => salaryStore.salaries.filter(r => r.paid))
const totalPaidAmount = computed(() =>
  paidRows.value.reduce((s, r) => s + r.paidAmount, 0)
)

function netSalary(row: SalaryRow) {
  return row.paid
    ? row.paidAmount
    : row.baseSalary + row.otAmount
}




const columns: QTableColumn<SalaryRow>[] = [
  { name: 'name', label: 'ชื่อ', field: 'name', align: 'center' },
  { name: 'role', label: 'ตำแหน่ง', field: 'role', align: 'center', sortable: true },

  {
    name: 'baseSalary',
    label: 'เงินเดือนพื้นฐาน',
    field: 'baseSalary',
    align: 'center',
    // style: 'width: 120px',
    sortable: true,
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'otHours',
    label: 'โอที (ชั่วโมง)',
    field: 'otHours',
    align: 'center',
    // style: 'width: 120px'
  },
  {
    name: 'otAmount',
    label: 'ค่าโอที (บาท)',
    field: 'otAmount',
    align: 'center',
    // style: 'width: 120px',
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'netSalary',
    label: 'เงินเดือนสุทธิ',
    field: row => netSalary(row),
    align: 'center',
    // style: 'width: 120px',
    sortable: true,
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'paydate',
    label: 'วันที่จ่ายเงิน',
    field: 'paydate',
    align: 'center',
    // style: 'width: 120px'
  },
  {
    name: 'status',
    label: 'สถานะ',
    field: 'status',
    align: 'center',
    sortable: true,
    // style: 'width: 120px'
  },
  {
    name: 'action',
    label: 'การจัดการ',
    field: () => '',
    align: 'center',
    // style: 'width: 150px'
  }
]


const receiptDialog = ref(false)
const confirmDialog = ref(false)
const allReceiptDialog = ref(false)
const selectedRow = ref<SalaryRow | null>(null)
const paymentMethod = ref<'cash' | 'bank'>('cash')
const bankAccount = ref('')
const transferAmount = ref<number | null>(null)

const paymentOptions = [
  { label: 'Cash', value: 'cash' },
  { label: 'Bank Transfer', value: 'bank' }
]

const canConfirmPayment = computed(() =>
  !!selectedRow.value && selectedRow.value.status === 'Working'
)

const allReceiptColumns: QTableColumn<SalaryRow>[] = [
  { name: 'name', label: 'Name', field: 'name' },
  { name: 'role', label: 'Role', field: 'role', align: 'center' },
  {
    name: 'netSalary',
    label: 'Net Salary',
    field: row => row.paidAmount,
    align: 'right',
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'paidAmount',
    label: 'ยอดที่จ่าย',
    field: 'paidAmount',
    align: 'right',
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'paydate',
    label: 'วันที่จ่าย',
    field: 'paydate',
    align: 'center'
  },
  { name: 'action', label: 'Action', field: () => '' }
]


function printCurrentReceipt() {
  if (!selectedRow.value) return

  setTimeout(() => {
    window.print()
  }, 200)
}

function printFromRow(row: SalaryRow) {
  selectedRow.value = row

  receiptDialog.value = true

  setTimeout(() => {
    window.print()
  }, 300)
}



function openPayDialog(row: SalaryRow) {
  const otHours = attendanceStore.getOtHoursByUser(row.id, '2026-01')
  salaryStore.updateOT(row.id, otHours)
  transferAmount.value = netSalary(row)
  selectedRow.value = row
  confirmDialog.value = true
}


function confirmPay() {
  if (!selectedRow.value) return
  salaryStore.paySalary(
    selectedRow.value.id,
    paymentMethod.value
  )
  confirmDialog.value = false
}


function openReceipt(row: SalaryRow) {
  selectedRow.value = row
  receiptDialog.value = true
}

function openAllReceipt() {
  if (!paidRows.value.length) {
    $q.notify({ type: 'info', message: 'ยังไม่มีบิลที่ชำระแล้ว' })
    return
  }
  allReceiptDialog.value = true
}

</script>

<style scoped>
.q-page {
  min-height: 100vh;
  font-family: 'Prompt', sans-serif;
}

.page-header {
  background: #f8f1e7;
  border-radius: 18px;
  padding: 16px 20px;
}

.page-header-text {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #4e342e;
}

.page-description {
  font-size: 14px;
  color: #7b5e57;
}

.table-card {
  margin-top: 16px;
  border-radius: 18px;
  background: #fffaf3;
  border-radius: 18px;
  overflow: hidden;
  background: #fffdf9;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.08);
}

.table-wrapper {
  border-radius: 18px;
  overflow: hidden;
}

.fixe-table {
  table-layout: auto;
  width: 100%;
}


:deep(.q-table td.text-right),
:deep(.q-table th.text-right) {
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
}


.receipt-card {
  width: 360px;
  border-radius: 18px;
}

.q-dialog__inner>.q-card {
  border-radius: 18px;
}

.q-badge {
  padding: 6px 10px;
  font-weight: 500;
}

:deep(.q-table thead tr) {
  background-color: #6f4e37;
}

:deep(.q-table thead th) {
  color: white;
  font-weight: 600;
}


.q-table tbody tr:hover {
  background-color: #f5eee6;
}

.text-h6 {
  color: #4e342e;
}

.q-btn {
  border-radius: 10px;
}

.all-receipt-card {
  min-width: 900px;
  background: #fffaf3;
  border-radius: 18px;
}

.all-receipt-card .q-table thead tr {
  background-color: #6f4e37;
}

.all-receipt-card .q-table thead th {
  color: white;
  font-weight: 600;
}

.all-receipt-card .q-table tbody tr:hover {
  background-color: #f5eee6;
}

.receipt-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.total-footer {
  text-align: right;
  font-size: 18px;
  font-weight: 600;
  color: #4e342e;
}

.amount-strong {
  font-weight: 700;
  font-size: 17px;
}

.header-icon {
  color: #6f4e37;
  padding: 10px;
  border-radius: 12px;
}
</style>
