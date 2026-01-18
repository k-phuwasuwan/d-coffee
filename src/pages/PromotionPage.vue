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
      <div class="row q-col-gutter-md">
        <div v-for="p in store.promotions" :key="p.id" class="col-12 col-md-4">
          <q-card>
            <q-card-section class="row items-center justify-between">

              <div>
                <div class="text-weight-bold">{{ p.name }}</div>

                <div class="text-caption text-grey">
                  {{ p.startAt }} ถึง {{ p.endAt }}
                </div>

                <div v-if="p.type === 'PERCENT_DISCOUNT'" class="text-caption text-brown">
                  ลด {{ p.percent }} %
                </div>

                <div v-if="p.type === 'BUY_X_GET_Y'" class="text-caption text-brown">
                  ซื้อ
                  <span v-for="(id, i) in p.buyProductIds" :key="'b-' + i" class="q-mr-xs">
                    {{ getProductName(id) }}
                  </span>
                  แถม
                  <span v-for="(id, i) in p.freeProductIds" :key="'f-' + i" class="q-mr-xs">
                    {{ getProductName(id) }}
                  </span>
                </div>
              </div>

              <div class="row items-center q-gutter-sm">
                <q-toggle :model-value="p.active" @update:model-value="store.togglePromotion(p.id)" />
                <q-btn flat icon="edit" color="primary" @click="editPromotion(p)" />
                <q-btn flat icon="delete" color="red" @click="store.removePromotion(p.id)" />
              </div>

            </q-card-section>
          </q-card>
        </div>
      </div>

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
  font-size: 25px;
  color: #8a6d55;
  margin-top: 2px;
}
</style>