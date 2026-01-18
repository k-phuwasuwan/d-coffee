<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div class="row items-center">
        <!-- <div class="text-h5 text-brown-9">การจ่ายเงินเดือนพนักงาน</div> -->
        <div>
          <div class="page-title">การจ่ายเงินเดือน</div>
          <div class="page-subtitle">จัดการและบันทึกรายการจ่ายเงินเดือนของพนักงาน</div>
        </div>
        <q-space />
        <q-btn icon="receipt_long" style="background-color: #6f4e37; color:#ffffff; font-size: 16px ;"
          label="เก็บบิลทั้งหมด" @click="openAllReceipt" />
      </div>
      <q-card class="table-card">
        <q-card-section class="q-pa-none table-wrapper">
          <q-table :rows="salaryRows" :columns="columns" row-key="id" flat bordered class="fixe-table shadow-5"
            table-header-class="bg-primary text-white">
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
                  <q-btn label="PAY" color="primary" style="font-size:15px ;" size="sm"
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

    <q-dialog v-model="confirmDialog">
      <q-card style="min-width: 420px">
        <q-card-section>
          <div class="text-h6">Payment Method</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedRow">
          <div class="q-mb-sm">
            <b>Name:</b> {{ selectedRow.name }}
          </div>

          <div class="q-mb-sm">
            <b>Net Salary:</b>
            ฿ {{ netSalary(selectedRow).toLocaleString() }}
          </div>

          <q-option-group v-model="paymentMethod" :options="paymentOptions" type="radio" inline class="q-mb-md" />

          <div v-if="paymentMethod === 'bank'">
            <q-input v-model="bankAccount" label="Bank Account Number" outlined />
            <q-input v-model.number="transferAmount" type="number" label="Transfer Amount" outlined class="q-mt-sm" />
          </div>

          <div v-else class="text-grey-7">
            Pay by cash:
            <b>฿ {{ netSalary(selectedRow).toLocaleString() }}</b>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn label="Confirm" color="green" :disable="!canConfirmPayment" @click="confirmPay" />
        </q-card-actions>
      </q-card>
    </q-dialog>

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

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuasar, type QTableColumn } from 'quasar'
import { useUserStore } from 'src/stores/user-store'
import { useSalaryStore, type SalaryRow } from 'src/stores/salaryStore'

const $q = useQuasar()

const userStore = useUserStore()
const salaryStore = useSalaryStore()

salaryStore.init(
  userStore.users.map(u => ({
    id: u.id,
    name: u.name,
    role: u.role,
    salary: u.salary,
    status: u.status as 'Working' | 'Terminated'
  }))
)


const currentUser = ref({ role: 'Manager' })
const isManager = computed(() => currentUser.value.role === 'Manager')

const salaryRows = computed(() => salaryStore.salaries)

function netSalary(row: SalaryRow) {
  return row.paid ? 0 : row.baseSalary + row.ot
}

const columns: QTableColumn[] = [
  { name: 'name', label: 'Name', field: 'name', align: 'center' },
  { name: 'role', label: 'Role', field: 'role', align: 'center' },
  { name: 'baseSalary', label: 'Base Salary', field: row => row.baseSalary, align: 'right', format: v => `฿ ${v.toLocaleString()}` },
  { name: 'ot', label: 'OT', field: 'ot', align: 'right', format: v => `฿ ${v.toLocaleString()}` },
  { name: 'netSalary', label: 'Net Salary', field: row => netSalary(row), align: 'right', format: v => `฿ ${v.toLocaleString()}` },
  { name: 'payDate', label: 'วันที่จ่าย', field: 'paydate', align: 'center' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'action', label: 'Action', field: () => null, align: 'center' }
]

const receiptDialog = ref(false)
const confirmDialog = ref(false)
const selectedRow = ref<SalaryRow | null>(null)

const paymentMethod = ref<'cash' | 'bank'>('cash')
const bankAccount = ref('')
const transferAmount = ref<number | null>(null)

const paymentOptions = [
  { label: 'Cash', value: 'cash' },
  { label: 'Bank Transfer', value: 'bank' }
]

const canConfirmPayment = computed(() => {
  if (!isManager.value || !selectedRow.value) return false
  if (selectedRow.value.status !== 'Working') return false
  if (paymentMethod.value === 'cash') return true
  return bankAccount.value.length > 0 && !!transferAmount.value && transferAmount.value > 0
})

function openPayDialog(row: SalaryRow) {
  selectedRow.value = row
  transferAmount.value = netSalary(row)
  confirmDialog.value = true
}

function confirmPay() {
  if (!selectedRow.value) return
  salaryStore.paySalary(selectedRow.value.id)
  confirmDialog.value = false
}

function openReceipt(row: SalaryRow) {
  selectedRow.value = salaryStore.byId(row.id) ?? null
  receiptDialog.value = true
}

function openAllReceipt() {
  const first = salaryStore.unpaid[0]
  if (!first) {
    $q.notify({ type: 'info', message: 'ไม่มีรายการค้างชำระ' })
    return
  }
  selectedRow.value = first
  receiptDialog.value = true
}
</script>

<style scoped>
.fixe-table table {
  table-layout: fixed;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.receipt-card {
  width: 320px;
  font-family: monospace;
}

/*Med*/
:deep(.fixe-table thead th) {
  color: #fffaf5;
  font-weight: 600;
  font-size: 14px;
  border: none;
  position: sticky;
  top: 0;
  z-index: 2;
  background-color: #6f4e37;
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
