<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Receipt</div>

    <q-table flat bordered dense hide-pagination :rows-per-page-options="[0]" :rows="rows" :columns="columns"
      row-key="id">
      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            <template v-if="col.name === 'operation'">
              <q-btn dense flat icon="expand_more" :rotate="expanded.has(props.row.id) ? 180 : 0"
                @click.stop="toggle(props.row.id)"
                :title="expanded.has(props.row.id) ? 'Close details' : 'Open details'" />
            </template>
            <template v-else>
              {{ getCellValue(col, props.row) }}
            </template>
          </q-td>
        </q-tr>

        <q-tr v-if="expanded.has(props.row.id)">
          <q-td :colspan="props.cols.length" class="bg-grey-1">
            <q-table flat dense :rows="props.row.details" :columns="columnsDetail" row-key="id">
              <template v-slot:body-cell-operation="p">
                <q-td :props="p">
                  <q-btn flat dense icon="edit" @click="onDetailEditConfirm(props.row.id, p.row)" />
                  <q-btn flat dense icon="delete" color="negative"
                    @click="onDetailDeleteConfirm(props.row.id, p.row)" />
                </q-td>
              </template>
            </q-table>
          </q-td>
        </q-tr>
      </template>
    </q-table>

    <!-- AUTH DIALOG -->
    <q-dialog v-model="authDialog.show">
      <q-card>
        <q-card-section>
          <div class="text-h6">ยืนยันรหัสพนักงาน</div>
          <div class="text-subtitle2">กรุณาใส่รหัสพนักงานเพื่ออนุมัติ</div>
        </q-card-section>

        <q-card-section>
          <q-input v-model="authDialog.code" label="รหัสพนักงาน" type="password" />
          <div v-if="authDialog.error" class="text-negative q-mt-sm">{{ authDialog.error }}</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" v-close-popup @click="resetAuthDialog" />
          <q-btn label="ยืนยัน" color="primary" @click="submitAuth" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- EDIT DIALOG -->
    <q-dialog v-model="editDialog.show">
      <q-card style="min-width:380px">
        <q-card-section>
          <div class="text-h6">แก้ไขรายการ</div>
        </q-card-section>

        <q-card-section>
          <q-input v-model="editDialog.model.name" label="Name" />
          <q-input v-model.number="editDialog.model.qty" label="Qty" type="number" />
          <q-input v-model.number="editDialog.model.price" label="Price" type="number" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" v-close-popup @click="closeEditDialog" />
          <q-btn label="บันทึก" color="primary" @click="saveEdit" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- CONFIRM DIALOG -->
    <q-dialog v-model="confirmDialog.show">
      <q-card>
        <q-card-section class="row items-center">
          <q-icon name="warning" color="amber" />
          <div class="q-ml-sm">
            <div class="text-h6">{{ confirmDialog.title }}</div>
            <div class="text-subtitle2">{{ confirmDialog.message }}</div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" v-close-popup @click="confirmDialogCancel" />
          <q-btn label="ยืนยัน" color="negative" @click="confirmDialogConfirm" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { QTableProps } from 'quasar'
import { useUserStore } from 'src/stores/user-store'

// ----- TYPES -----
type Detail = { id: number; name: string; qty: number; price: number; total?: number }
type Receipt = { id: number; date: string; qty: number; total: number; details: Detail[] }
type Column = NonNullable<QTableProps['columns']>[number]

// ----- COLUMNS -----
const columns: QTableProps['columns'] = [
  { name: 'id', label: 'ID', field: 'id', align: 'left' },
  { name: 'date', label: 'Date', field: 'date', align: 'center' },
  { name: 'qty', label: 'Qty', field: 'qty', align: 'center' },
  { name: 'total', label: 'Total', field: 'total', align: 'center', format: (v: number) => `$${v.toFixed(2)}` },
  { name: 'operation', label: ' ', field: 'operation', align: 'center', style: 'width:80px', headerStyle: 'width:80px' }
]

const columnsDetail: QTableProps['columns'] = [
  { name: 'id', label: 'ID', field: 'id', align: 'left' },
  { name: 'name', label: 'Name', field: 'name', align: 'center' },
  { name: 'qty', label: 'Qty', field: 'qty', align: 'center' },
  { name: 'price', label: 'Price', field: 'price', align: 'center', format: (v: number) => `$${v.toFixed(2)}` },
  { name: 'total', label: 'Total', field: 'total', align: 'center', format: (v: number) => `$${v.toFixed(2)}` },
  { name: 'operation', label: ' ', field: 'operation', align: 'center', style: 'width:120px', headerStyle: 'width:120px' }
]

// ----- SAMPLE DATA -----
const rows = ref<Receipt[]>([
  {
    id: 101,
    date: '2026-01-10',
    qty: 3,
    total: 180,
    details: [
      { id: 1, name: 'Coffee', qty: 2, price: 60, total: 120 },
      { id: 2, name: 'Cake', qty: 1, price: 60, total: 60 }
    ]
  },
  {
    id: 102,
    date: '2026-01-11',
    qty: 2,
    total: 200,
    details: [
      { id: 3, name: 'Sandwich', qty: 1, price: 120, total: 120 },
      { id: 4, name: 'Juice', qty: 1, price: 80, total: 80 }
    ]
  }
])

// ----- EXPAND SET -----
const expanded = ref(new Set<number>())

// helper (typed)
function getCellValue(col: Column, row: Receipt): unknown {
  // field อาจเป็น string หรือ function (row => value)
  const field = col.field as string | ((r: Receipt) => unknown)

  const val =
    typeof field === 'function'
      ? field(row)
      : (row as Record<string, unknown>)[field]

  // format อาจจะไม่กำหนด -> ถ้ากำหนด ให้พิมพ์ type ให้ชัด
  const format = col.format as ((v: unknown, r: Receipt) => unknown) | undefined

  return typeof format === 'function' ? format(val, row) : val
}

function toggle(id: number) {
  const s = expanded.value
  if (s.has(id)) s.delete(id)
  else s.add(id)
  expanded.value = new Set([...s])
}

// ----- PINIA USERSTORE -----
const userStore = useUserStore()

// ----- DIALOG STATES (use reactive so template can access props directly) -----
const confirmDialog = reactive({
  show: false,
  title: '',
  message: '',
  action: null as null | (() => void)
})

const authDialog = reactive({
  show: false,
  code: '',
  error: ''
})

const pendingAuthAction = ref<null | (() => void)>(null)

function confirmDialogConfirm() {
  confirmDialog.show = false
  if (confirmDialog.action) {
    pendingAuthAction.value = confirmDialog.action
    // open auth dialog
    authDialog.show = true
    authDialog.code = ''
    authDialog.error = ''
  }
}

function confirmDialogCancel() {
  confirmDialog.show = false
  confirmDialog.action = null
}

function resetAuthDialog() {
  authDialog.show = false
  authDialog.code = ''
  authDialog.error = ''
  pendingAuthAction.value = null
}

function submitAuth() {
  const code = authDialog.code?.trim()
  if (!code) {
    authDialog.error = 'กรุณากรอกรหัสพนักงาน'
    return
  }

  const u = userStore.users.find((x) => x.password === code && (x.role === 'manager' || x.role === 'supervisor'))

  if (!u) {
    authDialog.error = 'รหัสไม่ถูกต้องหรือสิทธิ์ไม่พอ'
    return
  }

  // success
  authDialog.show = false
  authDialog.code = ''
  authDialog.error = ''

  if (pendingAuthAction.value) {
    pendingAuthAction.value()
    pendingAuthAction.value = null
  }
}

// ----- EDIT DIALOG (reactive) -----
const editDialog = reactive({
  show: false,
  model: { id: 0, name: '', qty: 0, price: 0 } as Detail,
  receiptId: 0
})

function closeEditDialog() {
  editDialog.show = false
}

// save edit: ensure we include id when assigning
function saveEdit() {
  const r = rows.value.find((x) => x.id === editDialog.receiptId)
  if (!r) return
  const idx = r.details.findIndex((d) => d.id === editDialog.model.id)
  if (idx === -1) return

  r.details[idx] = {
    id: editDialog.model.id, // include id explicitly
    name: editDialog.model.name,
    qty: editDialog.model.qty,
    price: editDialog.model.price,
    total: editDialog.model.qty * editDialog.model.price
  }

  recalcReceiptTotals(r)
  closeEditDialog()
}

function recalcReceiptTotals(r: Receipt) {
  r.qty = r.details.reduce((s, d) => s + d.qty, 0)
  r.total = r.details.reduce((s, d) => s + (d.total ?? d.qty * d.price), 0)
}

// ----- handlers for edit/delete flow -----
function onDetailEditConfirm(receiptId: number, detail: Detail) {
  confirmDialog.show = true
  confirmDialog.title = 'ยืนยันการแก้ไข'
  confirmDialog.message = `ต้องการจะแก้ไขรายการ "${detail.name}" หรือไม่? การกระทำนี้ต้องได้รับการอนุมัติ`
  confirmDialog.action = () => {
    editDialog.model = { ...detail }
    editDialog.receiptId = receiptId
    editDialog.show = true
  }
}

function onDetailDeleteConfirm(receiptId: number, detail: Detail) {
  confirmDialog.show = true
  confirmDialog.title = 'ยืนยันการลบ'
  confirmDialog.message = `ต้องการลบรายการ "${detail.name}" ใช่หรือไม่? การลบต้องได้รับการอนุมัติ`
  confirmDialog.action = () => {
    const r = rows.value.find((x) => x.id === receiptId)
    if (!r) return
    r.details = r.details.filter((d) => d.id !== detail.id)
    recalcReceiptTotals(r)
  }
}
</script>
