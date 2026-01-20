<template>
  <q-page padding style="background-color: #e2cfac">
    <q-card class="page-header q-mb-md">
      <div class="row items-center">
        <div>
          <div class="page-title">จัดการโปรโมชั่น</div>
          <div class="page-subtitle">การจัดการโปรโมชั่นและส่วนลด</div>
        </div>
        <q-space />

        <div style="padding-top: 20px;" class="row items-center justify-between q-mb-md">
          <q-btn style="padding-left: 10px;" color="brown" icon="add" label="เพิ่มโปรโมชัน" @click="openAddDialog" />
        </div>
      </div>
      <q-card class="table-card">
        <q-card-section class="q-pa-none table-wrapper">
          <q-table flat bordered :rows="store.promotions" :columns="columns" row-key="id" class="promotion-table">

            <!-- ชื่อโปร -->
            <template #body-cell-name="props">
              <q-td :props="props">
                <div class="text-weight-bold">{{ props.row.name }}</div>
              </q-td>
            </template>

            <!-- วันที่ -->
            <template #body-cell-date="props">
              <q-td :props="props">
                {{ props.row.startAt }} – {{ props.row.endAt }}
              </q-td>
            </template>

            <!-- รายละเอียด -->
            <template #body-cell-detail="props">
              <q-td :props="props">
                <div v-if="props.row.type === 'PERCENT_DISCOUNT'">
                  ลด {{ props.row.percent }} %
                </div>

                <div v-else>
                  <div>
                    <b>ซื้อ:</b>
                    <span v-for="id in props.row.buyProductIds" :key="'b-' + id"
                      style="margin-left:6px; margin-right:6px;">
                      {{ getProductName(id) }}
                    </span>
                  </div>

                  <div style="margin-top:4px;">
                    <b>แถม:</b>
                    <span v-for="id in props.row.freeProductIds" :key="'f-' + id"
                      style="margin-left:6px; margin-right:6px;">
                      {{ getProductName(id) }}
                    </span>
                  </div>
                </div>
              </q-td>
            </template>

            <!-- สถานะ -->
            <template #body-cell-active="props">
              <q-td :props="props">
                <q-toggle :model-value="props.row.active" @update:model-value="store.togglePromotion(props.row.id)" />
              </q-td>
            </template>

            <!-- จัดการ -->
            <template #body-cell-actions="props">
              <q-td :props="props">
                <q-btn flat dense icon="edit" color="primary" @click="editPromotion(props.row)" />
                <q-btn flat dense icon="delete" color="red" @click="store.removePromotion(props.row.id)" />
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>



      <!-- DIALOG -->
      <q-dialog v-model="open">
        <q-card style="width: 420px">
          <q-card-section class="text-h6">
            {{ editingId === null ? 'เพิ่มโปรโมชัน' : 'แก้ไขโปรโมชัน' }}
          </q-card-section>

          <q-card-section class="q-gutter-md">

            <q-input v-model="form.name" label="ชื่อโปรโมชัน" />

            <q-select v-model="form.type" :options="types" label="ประเภทโปร" emit-value map-options />

            <q-input v-model="form.startAt" label="วันเริ่มโปร" readonly>
              <template #append>
                <q-icon name="event">
                  <q-popup-proxy cover>
                    <q-date v-model="form.startAt" mask="YYYY-MM-DD" />
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-input v-model="form.endAt" label="วันสิ้นสุดโปร" readonly>
              <template #append>
                <q-icon name="event">
                  <q-popup-proxy cover>
                    <q-date v-model="form.endAt" mask="YYYY-MM-DD" />
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-input v-if="form.type === 'PERCENT_DISCOUNT'" v-model.number="form.percent" type="number"
              label="ส่วนลด (%)" />

            <div v-if="form.type === 'BUY_X_GET_Y'" class="q-gutter-md">

              <div>
                <div class="text-caption">เมนูที่ต้องซื้อ</div>

                <div v-for="(_, index) in form.buyProductIds" :key="'buy-' + index"
                  class="row items-center q-gutter-sm">
                  <q-select v-model="form.buyProductIds[index]" :options="productOptions" label="ซื้อเมนู" emit-value
                    map-options class="col" clearable />
                  <q-btn flat icon="delete" color="red" :disable="form.buyProductIds.length === 1"
                    @click="removeBuy(index)" />
                </div>

                <q-btn flat icon="add" label="เพิ่มเมนูซื้อ" @click="addBuy" />
              </div>

              <!-- FREE -->
              <div>
                <div class="text-caption">เมนูแถม</div>

                <div v-for="(_, index) in form.freeProductIds" :key="'free-' + index"
                  class="row items-center q-gutter-sm">
                  <q-select v-model="form.freeProductIds[index]" :options="productOptions" label="แถมเมนู" emit-value
                    map-options class="col" clearable />
                  <q-btn flat icon="delete" color="red" :disable="form.freeProductIds.length === 1"
                    @click="removeFree(index)" />
                </div>

                <q-btn flat icon="add" label="เพิ่มเมนูแถม" @click="addFree" />
              </div>

            </div>

          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="ยกเลิก" @click="resetForm" />
            <q-btn color="brown" :label="editingId === null ? 'เพิ่ม' : 'บันทึก'" @click="savePromotion" />
          </q-card-actions>

        </q-card>
      </q-dialog>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Notify } from 'quasar'
import { usePromotionStore } from 'src/stores/promotionStore'
import { useProductStore } from 'src/stores/product-store'
import type { Promotion } from 'src/Models'
import type { QTableColumn } from 'quasar'

const store = usePromotionStore()
const productStore = useProductStore()

const open = ref(false)
const editingId = ref<number | null>(null)

const types = [
  { label: 'ส่วนลด (%)', value: 'PERCENT_DISCOUNT' },
  { label: 'ซื้อเมนู แถมเมนู', value: 'BUY_X_GET_Y' }
]

const productOptions = computed(() =>
  productStore.products.map(p => ({
    label: p.name,
    value: p.id
  }))
)

const emptyForm = (): Promotion => ({
  id: 0,
  name: '',
  type: 'PERCENT_DISCOUNT',
  percent: 0,
  startAt: '',
  endAt: '',
  active: true,
  buyProductIds: [null],
  freeProductIds: [null]
})

const form = ref<Promotion>(emptyForm())

const addBuy = () => form.value.buyProductIds.push(null)
const removeBuy = (i: number) =>
  form.value.buyProductIds.length > 1 && form.value.buyProductIds.splice(i, 1)

const addFree = () => form.value.freeProductIds.push(null)
const removeFree = (i: number) =>
  form.value.freeProductIds.length > 1 && form.value.freeProductIds.splice(i, 1)

function openAddDialog() {
  resetForm()
  open.value = true
}

function savePromotion() {
  if (!validateForm()) return

  if (editingId.value === null) {
    store.addPromotion({ ...form.value, id: Date.now() })
    Notify.create({ type: 'positive', message: 'เพิ่มโปรโมชันสำเร็จ' })
  } else {
    store.updatePromotion(form.value)
    Notify.create({ type: 'positive', message: 'แก้ไขโปรโมชันสำเร็จ' })
  }

  resetForm()
}

function editPromotion(p: Promotion) {
  form.value = {
    ...p,
    buyProductIds: p.buyProductIds.length ? [...p.buyProductIds] : [null],
    freeProductIds: p.freeProductIds.length ? [...p.freeProductIds] : [null],
  }
  editingId.value = p.id
  open.value = true
}

function resetForm() {
  form.value = emptyForm()
  editingId.value = null
  open.value = false
}

function validateForm(): boolean {
  if (!form.value.name || !form.value.startAt || !form.value.endAt) {
    Notify.create({ type: 'negative', message: 'โปรดกรอกข้อมูลให้ครบ' })
    return false
  }

  if (form.value.type === 'PERCENT_DISCOUNT' && form.value.percent <= 0) {
    Notify.create({ type: 'negative', message: 'กรุณากรอกเปอร์เซ็นส่วนลดให้ถูกต้อง' })
    return false
  }

  if (form.value.type === 'BUY_X_GET_Y') {
    const buy = form.value.buyProductIds.filter(Boolean)
    const free = form.value.freeProductIds.filter(Boolean)

    if (buy.length < 1 || free.length < 1) {
      Notify.create({ type: 'negative', message: 'ต้องเลือกอย่างน้อย 1 เมนูซื้อ และ 1 เมนูแถม' })
      return false
    }
  }

  return true
}

function getProductName(id?: number | null) {
  return productStore.products.find(p => p.id === id)?.name || '-'
}
const columns: QTableColumn<Promotion>[] = [
  {
    name: 'name',
    label: 'ชื่อโปรโมชันและส่วนลด',
    field: 'name',
    align: 'left'
  },
  {
    name: 'date',
    label: 'วันที่',
    field: (row: Promotion) => `${row.startAt} - ${row.endAt}`,
    align: 'left'
  },
  {
    name: 'detail',
    label: 'รายละเอียด',
    field: 'type',
    align: 'left'
  },
  {
    name: 'active',
    label: 'สถานะ',
    field: 'active',
    align: 'center'
  },
  {
    name: 'actions',
    label: '',
    field: 'id',
    align: 'center'
  }
]
</script>
<style scoped>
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
  font-size: 15px;
  color: #8a6d55;
  margin-top: 2px;
}

.promotion-table {
  background: #fff;
  border-radius: 14px;
}

:deep(.promotion-table thead tr) {
  background-color: #6f4e37;
}

:deep(.promotion-table thead th) {
  color: white;
  font-weight: 600;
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
</style>
