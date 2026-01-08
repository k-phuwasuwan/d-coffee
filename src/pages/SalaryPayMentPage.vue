<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Salary Payment</div>

    <q-table :rows="salaryRows" :columns="columns" row-key="id" flat bordered>
      <template v-slot:body-cell-status="props">
        <q-td align="center">
          <q-badge :color="props.row.paid ? 'green' : 'grey'">
            {{ props.row.paid ? 'ชำระเเล้ว' : 'ยังไม่ชำระ' }}
          </q-badge>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn label="pay" color="primary" size="sm" :disable="!isManager || props.row.paid"
            @click="openPayDialog(props.row)" />
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="confirmDialog">
      <q-card style="min-width: 420px">
        <q-card-section>
          <div class="text-h6">Payment Method</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedRow">
          <div class="q-mb-sm">
            <b>Email:</b> {{ selectedRow.email }}
          </div>

          <div class="q-mb-sm">
            <b>Net Salary:</b>
            ฿ {{ netSalary(selectedRow).toLocaleString() }}
          </div>

          <q-option-group v-model="paymentMethod" :options="paymentOptions" type="radio" inline class="q-mb-md" />

          <div v-if="paymentMethod === 'bank'">
            <q-input v-model="bankAccount" label="Bank Account Number" outlined class="q-mb-sm" />
            <q-input v-model.number="transferAmount" type="number" label="Transfer Amount" outlined />
          </div>

          <div v-if="paymentMethod === 'cash'" class="text-grey-7">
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
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { QTableColumn } from 'quasar'
import { useUserStore } from 'src/stores/user-store'

const userStore = useUserStore()

const currentUser = ref({
  email: 'manager1@gmail.com',
  role: 'manager'
})

const isManager = computed(() => currentUser.value.role === 'manager')

const baseSalaryMap: Record<string, number> = {
  manager: 30000,
  supervisor: 22000,
  employee: 15000
}

interface SalaryRow {
  id: number
  email: string
  role: string
  baseSalary: number
  ot: number
  paid: boolean
  paydate: string
}


const salaryRows = ref<SalaryRow[]>(
  userStore.users.map(u => {
    const base = baseSalaryMap[u.role] ?? 0
    const otValue = Math.floor(Math.random() * 3000)

    return {
      id: u.id,
      email: u.email,
      role: u.role,
      baseSalary: base,
      ot: otValue,
      paid: false,
      paydate: ''
    }
  })
)

function netSalary(row: SalaryRow) {
  return row.baseSalary + row.ot
}

const columns: QTableColumn[] = [
  {
    name: 'email',
    label: 'Email',
    field: 'email',
    align: 'left'
  },
  {
    name: 'role',
    label: 'Role',
    field: 'role',
    align: 'center'
  },
  {
    name: 'baseSalary',
    label: 'Base Salary',
    field: row => row.baseSalary,
    align: 'right',
    format: val => `฿ ${val.toLocaleString()}`
  },
  {
    name: 'ot',
    label: 'OT',
    field: 'ot',
    format: val => `฿ ${val.toLocaleString()}`,
    align: 'right'
  },
  {
    name: 'netSalary',
    label: 'Net Salary',
    field: row => netSalary(row),
    align: 'right',
    format: val => `฿ ${val.toLocaleString()}`
  },
  {
    name: 'payDate',
    label: 'วันที่จ่าย',
    field: 'paydate',
    align: 'center',
    format: val => val ? val : ''
  },
  {
    name: 'status',
    label: 'Status',
    field: 'paid',
    align: 'center'
  },
  {
    name: 'action',
    label: 'Action',
    field: () => null,
    align: 'center'
  }
]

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

  if (paymentMethod.value === 'cash') return true

  return (
    bankAccount.value.trim() !== '' &&
    transferAmount.value !== null &&
    transferAmount.value > 0
  )
})

function openPayDialog(row: SalaryRow) {
  selectedRow.value = row
  paymentMethod.value = 'cash'
  bankAccount.value = ''
  transferAmount.value = netSalary(row)
  confirmDialog.value = true
}

function confirmPay() {
  if (!selectedRow.value) return
  selectedRow.value.paid = true
  selectedRow.value.paydate = getToday()
  confirmDialog.value = false
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

</script>