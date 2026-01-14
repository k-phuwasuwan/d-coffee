<template>
  <q-page class="q-pa-md bg-grey-1">

    <div class="row items-center justify-between q-mb-md">
      <div class="text-h5 text-weight-bold">Promotion</div>
      <q-btn color="brown" icon="add" label="เพิ่มโปรโมชัน" @click="openAddDialog" />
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
                ซื้อ {{ getProductName(p.buyProductId) }}
                แถม {{ getProductName(p.freeProductId) }}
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

    <q-dialog v-model="open">
      <q-card style="width: 420px">
        <q-card-section class="text-h6">
          {{ editingId === null ? 'เพิ่มโปรโมชัน' : 'แก้ไขโปรโมชัน' }}
        </q-card-section>

        <q-card-section class="q-gutter-sm">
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

          <div v-if="form.type === 'BUY_X_GET_Y'" class="q-gutter-sm">
            <q-select v-model="form.buyProductId" :options="productOptions" label="ซื้อเมนู" emit-value map-options />

            <q-select v-model="form.freeProductId" :options="productOptions" label="แถมเมนู" emit-value map-options />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" @click="resetForm" />
          <q-btn color="brown" :label="editingId === null ? 'เพิ่ม' : 'บันทึก'" @click="savePromotion" />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-page>
</template>


<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePromotionStore } from 'src/stores/promotionStore'
import { useProductStore } from 'src/stores/product-store'
import type { Promotion } from 'src/Models'
import { Notify } from 'quasar'
function validateForm(): boolean {
  if (!form.value.name || !form.value.startAt || !form.value.endAt) {
    Notify.create({
      type: 'negative',
      message: 'โปรดกรอกข้อมูลให้ครบ'
    })
    return false
  }

  if (form.value.type === 'PERCENT_DISCOUNT') {
    if (!form.value.percent || form.value.percent <= 0) {
      Notify.create({
        type: 'negative',
        message: 'กรุณากรอกเปอร์เซ็นส่วนลดให้ถูกต้อง'
      })
      return false
    }
  }

  if (form.value.type === 'BUY_X_GET_Y') {
    if (!form.value.buyProductId || !form.value.freeProductId) {
      Notify.create({
        type: 'negative',
        message: 'กรุณาเลือกเมนูซื้อและเมนูแถม'
      })
      return false
    }

    if (form.value.buyProductId === form.value.freeProductId) {
      Notify.create({
        type: 'warning',
        message: 'เมนูซื้อและเมนูแถมต้องไม่ใช่เมนูเดียวกัน'
      })
      return false
    }
  }

  return true
}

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
  active: true
})


const form = ref<Promotion>(emptyForm())

function openAddDialog() {
  resetForm()
  open.value = true
}

function savePromotion() {
  if (!validateForm()) return

  if (editingId.value === null) {
    store.addPromotion({ ...form.value, id: Date.now() })
    Notify.create({
      type: 'positive',
      message: 'เพิ่มโปรโมชันสำเร็จ'
    })
  } else {
    store.updatePromotion(form.value)
    Notify.create({
      type: 'positive',
      message: 'แก้ไขโปรโมชันสำเร็จ'
    })
  }

  resetForm()
}

function editPromotion(p: Promotion) {
  form.value = { ...p }
  editingId.value = p.id
  open.value = true
}

function resetForm() {
  form.value = emptyForm()
  editingId.value = null
  open.value = false
}

function getProductName(id?: number) {
  return productStore.products.find(p => p.id === id)?.name || '-'
}
</script>
