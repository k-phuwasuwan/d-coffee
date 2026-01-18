<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div class="row items-center">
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

      <q-card class="table-card">
        <q-card-section class="q-pa-none table-wrapper">
          <q-table :rows="salaryRows" :columns="columns" row-key="id" flat bordered class="fixe-table shadow-5">
            <template v-slot:body-cell-status="props">
              <q-td align="center">
                <q-badge :color="props.row.paid ? 'green' : 'grey'">
                  {{ props.row.paid ? 'ชำระแล้ว' : props.row.status }}
                </q-badge>
              </q-td>
            </template>

            <template v-slot:body-cell-action="props">
              <q-td align="center">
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

          <q-option-group v-model="paymentMethod" :options="paymentOptions" type="radio" inline />

          <div v-if="paymentMethod === 'bank'">
            <q-input v-model="bankAccount" label="Bank Account" outlined />
            <q-input v-model.number="transferAmount" type="number" label="Amount" outlined class="q-mt-sm" />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn label="Confirm" color="green" :disable="!canConfirmPayment" @click="confirmPay" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- ===== ใบเสร็จเดี่ยว ===== -->
    <q-dialog v-model="receiptDialog">
      <q-card class="receipt-card q-pa-md">
        <q-card-section class="text-center text-h6">
          ใบเสร็จจ่ายเงิน
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedRow">
          <div class="row justify-between q-mb-sm">
            <span>ชื่อ</span>
            <span>{{ selectedRow.name }}</span>
          </div>
          <div class="row justify-between q-mb-sm">
            <span>วันที่</span>
            <span>{{ selectedRow.paydate }}</span>
          </div>
          <div class="row justify-between">
            <span>ยอดที่จ่าย</span>
            <span>฿ {{ selectedRow.paidAmount.toLocaleString() }}</span>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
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
                  <q-btn icon="print" flat round size="sm" color="brown" @click="printReceipt(props.row)" />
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
import { ref, computed } from 'vue'
import { useQuasar, type QTableColumn } from 'quasar'
import { useUserStore } from 'src/stores/user-store'
import { useSalaryStore, type SalaryRow, type User } from 'src/stores/salaryStore'

const $q = useQuasar()
const userStore = useUserStore()
const salaryStore = useSalaryStore()

salaryStore.init(
  userStore.users.map(u => ({
    id: u.id,
    name: u.name,
    role: u.role,
    salary: u.salary,
    status: u.status === 'Working' ? 'Working' : 'Terminated'
  })) as User[]
)

const currentUser = ref({ role: 'Manager' })
const isManager = computed(() => currentUser.value.role === 'Manager')

const salaryRows = computed(() => salaryStore.salaries)
const paidRows = computed(() => salaryStore.salaries.filter(r => r.paid))
const totalPaidAmount = computed(() =>
  paidRows.value.reduce((s, r) => s + r.paidAmount, 0)
)

function netSalary(row: SalaryRow) {
  return row.paid ? 0 : row.baseSalary + row.ot
}

const columns: QTableColumn<SalaryRow>[] = [
  { name: 'name', label: 'Name', field: 'name' },
  { name: 'role', label: 'Role', field: 'role', align: 'center' },
  {
    name: 'baseSalary',
    label: 'Base Salary',
    field: 'baseSalary',
    align: 'right',
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'ot',
    label: 'OT',
    field: 'ot',
    align: 'right',
    format: v => `฿ ${v.toLocaleString()}`
  },
  {
    name: 'netSalary',
    label: 'Net Salary',
    field: row => netSalary(row),
    align: 'right',
    format: v => `฿ ${v.toLocaleString()}`
  },
  { name: 'paydate', label: 'วันที่จ่าย', field: 'paydate', align: 'center' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'action', label: 'Action', field: () => '' }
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
    field: row => row.baseSalary + row.ot,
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


function openPayDialog(row: SalaryRow) {
  selectedRow.value = row
  confirmDialog.value = true
}

function confirmPay() {
  if (!selectedRow.value) return
  salaryStore.paySalary(selectedRow.value.id)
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

function printReceipt(row: SalaryRow) {
  selectedRow.value = row
  setTimeout(() => {
    window.print()
  }, 200)
}

</script>

<style scoped>
.q-page {
  min-height: 100vh;
  font-family: 'Prompt', sans-serif;
}

.page-header {
  background: #f8f1e7;
  border-radius: 16px;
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
  border-radius: 16px;
  background: #fffaf3;
}

.table-wrapper {
  border-radius: 16px;
  overflow: hidden;
}

.fixe-table {
  table-layout: fixed;
}

.fixe-table th,
.fixe-table td {
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 6px;
}

.receipt-card {
  width: 360px;
  border-radius: 16px;
}

.q-dialog__inner>.q-card {
  border-radius: 18px;
}

.q-badge {
  padding: 6px 10px;
  font-weight: 500;
}

.q-table thead tr {
  background-color: #efebe9;
}

.q-table thead th {
  font-weight: 600;
  color: #4e342e;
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
  background-color: #efebe9;
}

.all-receipt-card .q-table thead th {
  font-weight: 600;
  color: #4e342e;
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
</style>