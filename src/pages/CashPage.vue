<template>
  <q-page class="q-pa-md" style="background-color: wheat">
    <div class="container">
      <div class="row no-wrap body">
        <div class=" col left-col">
          <q-card>
            <q-card-section>
              <div class="text-h5 display-cash" style="">{{ displayCash }}</div>
            </q-card-section>

            <q-separator />

            <q-card-section class="row q-pa-sm" style="width: 100%; gap: 8px;">
              <div style="width: 100%;" class="keypad-grid">
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('1')">1</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('2')">2</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('3')">3</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('X')">
                  <q-icon name="clear" />
                </q-btn>

                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('4')">4</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('5')">5</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('6')">6</q-btn>
                <q-btn tabindex="-1" unelevated class="key key--accent" @click="insertKeyPad('-')">
                  <q-icon name="backspace" />
                </q-btn>

                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('7')">7</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('8')">8</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('9')">9</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('.')">.</q-btn>

                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('0')">0</q-btn>
                <q-btn tabindex="-1" unelevated class="key" @click="insertKeyPad('00')">00</q-btn>
                <q-btn tabindex="-1" unelevated class="key wide enter" @click="checkout()">
                  <div class="enter-content">
                    <q-icon name="done" />
                    <span> Enter</span>
                  </div>
                </q-btn>

              </div>
            </q-card-section>

            <q-separator />

            <q-card-section style="margin-bottom: 2px;">
              <div style="width: 100%;" class="keypad-grid">
                <q-btn tabindex="-1" class="key wide coupon" label="โปรโมชั่น" @click="showPromoDialog = true" />
                <q-btn tabindex="-1" class="key wide use-point" label="ใช้แต้ม" :disable="!member"
                  @click="showUsePointDialog = true" />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class=" col right-col">
          <q-card class="cart-card">
            <q-card-section class="row items-center justify-between q-px-md q-pt-md sticky-header">
              <div class="text-h5">Cart</div>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pa-none">
              <q-scroll-area style="height: 450px">
                <div class="cart-table">
                  <div v-for="item in items" :key="item.id" class="cart-row row items-center q-pa-sm">
                    <div class="col">
                      <div class="text-h5">{{ item.product.name }}
                        <span v-if="item.product.size"> — {{ item.product.size }}</span>
                      </div>
                      <div class="text-h5">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>
                    <div class="row items-center no-wrap q-gutter-sm">
                      <div class="amount">{{ item.amount }}</div>
                      <div class="text-h5 q-ml-md">
                        {{ formatCurrency(item.isFree ? 0 : item.product.price * item.amount) }}
                      </div>

                    </div>
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pt-md q-px-md" style="height: 178px">
              <div class="row items-center justify-between">
                <div class="column">
                  <div style="width: 100%;" class="text-h5 row">สมาชิก: {{ memberName }} </div>
                  <div class="text-h5">จำนวนสินค้า : {{ totalItems }}</div>
                  <div class="text-h5">ส่วนลด : {{ discount }}</div>
                  <div v-if="selectedPromotion" class="text-h6 text-positive q-mt-sm">
                    ใช้โปร: {{ selectedPromotion.name }}
                  </div>
                </div>
                <div class="text-h3"> {{ formatCurrency(total) }}</div>
              </div>

            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- โปรโมชั่น -->
      <q-dialog v-model="showPromoDialog">
        <q-card style="min-width: 300px">
          <q-card-section class="text-h6">
            เลือกโปรโมชั่น
          </q-card-section>

          <q-list bordered>
            <q-item v-for="p in availablePromotions" :key="p.id" clickable :disable="selectedPromotion?.id === p.id"
              @click="applyPromotion(p)">
              <q-item-section>{{ p.name }}</q-item-section>
            </q-item>


            <q-item v-if="availablePromotions.length === 0">
              <q-item-section class="text-grey">
                ยังไม่มีโปรโมชั่นที่ใช้ได้
              </q-item-section>
            </q-item>
          </q-list>

        </q-card>
      </q-dialog>

      <!-- ใบเสร็จ -->
      <q-dialog v-model="showReport" persistent>
        <q-card style="width: 450px; border-radius: 15px;">
          <q-card-section class="bg-brown-9 text-white row items-center no-print">
            <div class="text-h6"><q-btn icon="close" flat round dense v-close-popup @click="closeReport" />
              บันทึกการชำระเงิน </div>

          </q-card-section>

          <q-card-section class="q-pa-xl printable-area">
            <div class="text-center">
              <q-icon name="local_cafe" size="70px" class="q-mr-sm" />
              <div class="text-h6 text-bold">D-Coffee</div>
              <div class="text-h4 text-bold">SALES RECEIPT</div>
              <div class="text-subtitle2 q-mt-xs">เลขที่อ้างอิง: #{{ reportId }}</div>
              <div class="text-caption text-grey-7 q-mt-sm">
                วันที่: {{ reportDate }} <br>
                สมาชิก: {{ memberName }}
              </div>
            </div>

            <q-separator dashed color="black" class="q-my-lg" />

            <div class="row text-bold q-mb-md border-bottom-thick">
              <div class="col-6">รายการ</div>
              <div class="col-3 text-right">จำนวน</div>
              <div class="col-3 text-right">รวม</div>
            </div>

            <div v-for="(it, idx) in reportItems" :key="idx" class="row q-py-sm border-bottom">
              <div class="col-6">{{ it.name }}</div>
              <div class="col-3 text-right">{{ it.amount }} {{ it.unit }}</div>
              <div class="col-3 text-right">{{ formatCurrency(it.total) }}</div>
            </div>

            <q-separator dashed color="black" class="q-my-lg" />

            <div class="row items-center justify-between text-h6">
              <div>รวมทั้งสิ้น</div>
              <div>{{ formatCurrency(reportSummary.subTotal) }}</div>
            </div>

            <div v-if="reportSummary.discount > 0" class="row items-center justify-between text-h6 text-red">
              <div>ส่วนลด</div>
              <div>-{{ formatCurrency(reportSummary.discount) }}</div>
            </div>

            <q-separator spaced />

            <div class="row items-center justify-between text-h6 text-bold">
              <div>รวมสุทธิ</div>
              <div>{{ formatCurrency(reportSummary.totalAmount) }}</div>
            </div>
            <div class="row items-center justify-between text-h6">
              <div>รับเงิน</div>
              <div>{{ formatCurrency(reportSummary.cashReceived) }}</div>
            </div>
            <div class="row items-center justify-between text-h6">
              <div>ทอน</div>
              <div>{{ formatCurrency(reportSummary.change) }}</div>
            </div>
            <div class="row items-center justify-between text-h6 text-bold">
              <div>ได้รับแต้ม</div>
              <div>{{ (reportSummary.gainingPoint ?? 0) }} แต้ม</div>
            </div>

            <div class="print-only text-center q-mt-xl">
              <div class="q-mt-xl border-top q-pt-sm">ลงชื่อผู้รับเงิน</div>
            </div>

            <q-separator spaced />


          </q-card-section>

          <q-card-actions align="center" class="no-print q-pb-lg">
            <q-btn unelevated color="brown-6" icon="print" label="พิมพ์ใบเสร็จ" @click="printReport" class="q-px-lg" />
            <q-btn flat color="black" label="ปิด" v-close-popup @click="closeReport" />
          </q-card-actions>

          <q-separator spaced />


        </q-card>
      </q-dialog>

      <!-- ใช้แต้ม -->
      <q-dialog v-model="showUsePointDialog">
        <q-card style="min-width: 400px">
          <q-card-section>
            <div class="text-h5">ข้อมูลสมาชิก</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="text-h5"> ชื่อ : {{ member?.name }}</div>
            <div class="text-h5"> แต้มคงเหลือ : {{ member?.point }}</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="text-h5">ใช้แต้มลดได้ {{ usablePoint }} บาท</div>
            <div class="row">
              <div class="text-h5 col-6">ต้องการใช้แต้มลด</div>
              <div class="text-h5 col" style="text-align: center;">{{ displayPoint }}</div>
              <div class="text-h5 col-1" style="left: 1000px;">บาท</div>
            </div>
          </q-card-section>
          <q-separator />

          <q-card-section class="row q-pa-sm" style="width: 100%;">
            <div style="width: 100%;" class="keypad-grid point">
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('1')">1</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('2')">2</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('3')">3</q-btn>

              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('4')">4</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('5')">5</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('6')">6</q-btn>

              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('7')">7</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('8')">8</q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('9')">9</q-btn>

              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('X')">
                <q-icon name="clear" />
              </q-btn>
              <q-btn tabindex="-1" unelevated class="key member" @click="insertPoint('0')">0</q-btn>

              <q-btn tabindex="-1" unelevated class="key member key--accent" @click="insertPoint('-')">
                <q-icon name="backspace" />
              </q-btn>

              <q-btn tabindex="-1" unelevated class="key wide three enter" @click="usePoint()">
                <div class="enter-content">
                  <q-icon name="done" />
                  <span> Enter</span>
                </div>
              </q-btn>

            </div>
          </q-card-section>
        </q-card>
      </q-dialog>

      <q-btn class="return" label="Return to Pos" @click="router.push('/pos_page')" />
      <br>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { useCheckoutStore } from 'src/stores/checkout-store';
import { onBeforeUnmount, onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { usePromotionStore } from 'src/stores/promotionStore'
import type { Promotion, Reciept } from 'src/Models'
import { usePosStore } from 'src/stores/pos-store';
import { useRecieptStore } from 'src/stores/recieptStore';
import { useAuthStore } from 'src/stores/authStore';
import { useProductStore } from 'src/stores/product-store';


const authStore = useAuthStore();
const recieptStore = useRecieptStore();
const showPromoDialog = ref(false)
const selectedPromotion = ref<Promotion | null>(null)
const $q = useQuasar();

const availablePromotions = computed(() => {
  return promotionStore.promotions.filter(p => {
    if (!p.active) return false

    // โปร % แสดงได้เสมอ
    if (p.type === 'PERCENT_DISCOUNT') return true

    // โปรแถม แสดงได้เฉพาะเมื่อซื้อครบ
    if (p.type === 'BUY_X_GET_Y') {
      return hasBuyItems(
        p.buyProductIds.filter((id): id is number => id !== null)
      )
    }

    return false
  })
})


function hasBuyItems(buyIds: number[]) {
  return buyIds.every(id =>
    checkoutStore.productItems.some(
      it =>
        it.product.id === id &&
        it.amount > 0 &&
        !it.isFree
    )
  )
}



function applyPromotion(p: Promotion) {

  // ⛔ ถ้าโปรนี้ถูกเลือกอยู่แล้ว → ไม่ทำอะไร
  if (selectedPromotion.value?.id === p.id) {
    return
  }

  // 🧹 ล้างผลโปรเก่า
  clearPromotionEffect()

  selectedPromotion.value = p
  discount.value = 0

  // 🔹 โปรลด %
  if (p.type === 'PERCENT_DISCOUNT') {
    discount.value = Math.floor(
      sumPrice.value * (p.percent ?? 0) / 100
    )
  }

  // 🔹 โปรแถม (ตามจำนวนที่ซื้อ)
  if (p.type === 'BUY_X_GET_Y') {

    // 1️⃣ หาจำนวนที่ซื้อได้จริงของตัวหลัก
    const buyCounts = p.buyProductIds
      .filter((id): id is number => id !== null)
      .map(buyId => {
        const item = checkoutStore.productItems.find(
          it => it.product.id === buyId && !it.isFree
        )
        return item?.amount ?? 0
      })

    // จำนวนชุดโปรที่ใช้ได้ (เช่น ซื้อ 2 ตัว → ได้ 2)
    const promoCount = Math.min(...buyCounts)

    if (promoCount <= 0) return

    // 2️⃣ จัดการของแถม
    p.freeProductIds
      .filter((id): id is number => id !== null)
      .forEach(freeId => {

        const existing = checkoutStore.productItems.find(
          it => it.product.id === freeId && it.isFree
        )

        if (existing) {
          // ✅ ถ้ามีของแถมแล้ว → อัปเดตจำนวนให้ตรง
          existing.amount = promoCount
          return
        }

        const product = useProductStore().products.find(pr => pr.id === freeId)
        if (!product) return

        // ✅ ถ้ายังไม่มี → เพิ่มใหม่
        checkoutStore.productItems.push({
          id: Date.now() + freeId,
          product,
          amount: promoCount,
          isFree: true
        })
      })
  }



  showPromoDialog.value = false
}
function clearPromotionEffect() {
  // ✅ ลบของแถมแบบไม่ทำลาย reference
  checkoutStore.productItems.splice(
    0,
    checkoutStore.productItems.length,
    ...checkoutStore.productItems.filter(it => !it.isFree)
  )

  discount.value = 0
}




const checkoutStore = useCheckoutStore();
const promotionStore = usePromotionStore();
const router = useRouter();
const pos = usePosStore();

const items = checkoutStore.productItems;
const member = checkoutStore.curMember;

const totalItems = computed(() =>
  items.filter(i => !i.isFree).reduce((a, b) => a + b.amount, 0)
)
const sumPrice = computed(() => checkoutStore.sumPrice);
const memberName = computed(() => member?.name ?? '');
const currentUser = computed(() => authStore.user?.name || 'Admin');
const usablePoint = computed(() => {
  const pointValue = (member!.point || 0) / 100;

  if (pointValue > total.value) {
    return Math.floor(total.value);
  } else {
    return Math.floor(pointValue);
  }
});
const total = computed(() =>
  Math.max(sumPrice.value - discount.value, 0)
)
const earningPoint = computed(() => {
  if (member) {
    return Math.round((sumPrice.value - discount.value) / 5);
  }
  else {
    return 0;
  }
});

const showUsePointDialog = ref(false)
const discount = ref(0);

const displayCash = ref('');
const cash = ref(0.0);

const displayPoint = ref('');
const points = ref(0.0);

const showReport = ref(false);
const reportId = ref('');
const reportDate = ref('');
const currentMem = ref(pos.memberName ?? ' ');
const reportItems = ref<Array<{ name: string; amount: number; unit: string; total: number }>>([]);
const reportSummary = ref<{
  subTotal: number
  discount: number
  totalAmount: number
  cashReceived: number
  change: number
  gainingPoint?: number
}>({
  subTotal: 0,
  discount: 0,
  totalAmount: 0,
  cashReceived: 0,
  change: 0,
  gainingPoint: 0,
})


function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

function insertKeyPad(s: string) {
  if (s == 'X') {
    displayCash.value = ''
    cash.value = 0
    return
  }

  if (s == '.' && displayCash.value.length < 1) {
    return
  }

  if (displayCash.value.includes('.') && s == '.') {
    return
  }

  if (s === '-') {
    displayCash.value = displayCash.value.slice(0, -1);
    cash.value = parseFloat(displayCash.value || '0');
    return;
  }

  if (displayCash.value.length >= 12) {
    return;
  }

  displayCash.value += s
  cash.value = parseFloat(displayCash.value || '0')
}


function checkout() {
  const totalDue = total.value;
  if (cash.value < totalDue) {
    $q.notify({ message: 'จำนวนเงินที่รับมาไม่เพียงพอ', color: 'red-5', position: 'top', });
    return;
  }

  if (member) {
    member.point += earningPoint.value
  }

  prepareReportSnapshot(cash.value);

  const newReciept: Reciept = {
    id: reportId.value,
    date: reportDate.value,
    items: items.map(item => ({
      id: item.product.id,
      name: item.product.name + (item.isFree ? ' (แถม)' : ''),
      amount: item.amount,
      pricePerUnit: item.isFree ? 0 : item.product.price,
      totalPrice: item.isFree ? 0 : item.product.price * item.amount,
      size: item.product.size || '-'
    })),

    promotion: reportSummary.value.discount || 0,
    subTotal: reportSummary.value.subTotal,
    discount: reportSummary.value.discount,
    totalAmount: reportSummary.value.totalAmount,
    point: reportSummary.value.gainingPoint ?? 0,
    paymentMethod: 'cash',
    cashReceived: reportSummary.value.cashReceived,
    change: reportSummary.value.change,
    memberId: member?.id ?? null,
    memberName: memberName.value,
    cashier: currentUser.value
  };

  recieptStore.addReciept(newReciept);

  pos.clearCart?.();
  checkoutStore.clearCheckout?.();

  showReport.value = true;
}

function insertPoint(s: string) {
  if (s == 'X') {
    displayPoint.value = ''
    points.value = 0
    return
  }

  if (s == '.' && displayPoint.value.length < 1) {
    return
  }

  if (displayPoint.value.includes('.') && s == '.') {
    return
  }

  if (s === '-') {
    displayPoint.value = displayPoint.value.slice(0, -1);
    points.value = parseFloat(displayPoint.value || '0');
    return;
  }

  if (displayPoint.value.length >= 10) {
    return;
  }

  displayPoint.value += s
  points.value = parseFloat(displayPoint.value || '0')
}

function usePoint() {
  if (usablePoint.value >= points.value) {
    discount.value += points.value
    member!.point -= (points.value * 100)
    showUsePointDialog.value = false
    return
  }

  $q.notify({ message: 'แต้มไม่เพียงพอ', color: 'red-5', position: 'top', });
  return;

}

function prepareReportSnapshot(cashGiven = 0) {
  const snapshot = items.map((it) => ({
    name:
      it.product.name +
      (it.isFree ? ' (แถม)' : '') +
      (it.product.size ? ` (${it.product.size})` : ''),
    amount: it.amount,
    unit: 'ชิ้น',
    total: it.isFree ? 0 : it.product.price * it.amount,
  }))


  reportItems.value = snapshot

  const subTotal = snapshot.reduce((a, b) => a + b.total, 0)
  const discountValue = discount.value
  const totalAfterDiscount = Math.max(subTotal - discountValue, 0)
  const change = cashGiven - totalAfterDiscount

  reportSummary.value = {
    subTotal,
    discount: discountValue,
    totalAmount: totalAfterDiscount,
    cashReceived: cashGiven,
    change: change > 0 ? change : 0,
    gainingPoint: earningPoint.value
  }

  reportId.value = String(Date.now())
  reportDate.value = new Date().toLocaleString('th-TH', { hour12: false })
  currentMem.value = pos.curMember?.name ?? 'พนักงาน'
}

function printReport() {
  window.print();
}

async function closeReport() {
  showReport.value = false;
  displayCash.value = '';
  cash.value = 0;
  discount.value = 0;
  selectedPromotion.value = null;
  pos.clearMember();
  await router.push('/pos_page')
}

function handleKeydown(e: KeyboardEvent) {
  if (showUsePointDialog.value) {
    if (e.key >= '0' && e.key <= '9') {
      insertPoint(e.key);
      return;
    }

    if (e.key === 'Backspace') {
      insertPoint('-');
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      usePoint();
      return;
    }
  }

  if (e.key >= '0' && e.key <= '9') {
    insertKeyPad(e.key);
    return;
  }

  if (e.key === '.') {
    insertKeyPad('.');
    return;
  }

  if (e.key === 'Backspace') {
    insertKeyPad('-');
    return;
  }

  if (e.key === 'Enter') {
    e.preventDefault();
    checkout();
    return;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  gap: 16px;
}

.body {
  gap: 16px;
  height: 100%;
}

.left-col {
  flex: 1 1 68%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.right-col {
  flex: 1 1 700px;
}

.cart-card {
  position: sticky;
  top: 16px;
}

.amount {
  min-width: 28px;
  text-align: center;
  font-size: 25px;
}

.display-cash {
  height: 50px;
  padding-top: 10px;
  text-align: center;
  font-size: 50px;
}

.return {
  width: 100%;
  height: 50px;
  font-size: 35px;
  top: 16px;
  border-radius: 12px;
  background: linear-gradient(180deg, #a81212fa, #470000);
  color: rgb(255, 255, 255);
  font-size: 30px;
}

.keypad-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
  align-items: stretch;
  padding: 8px;
  box-sizing: border-box;
  border-radius: 10px;
}

.keypad-grid.point {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
  align-items: stretch;
  padding: 8px;
  box-sizing: border-box;
  border-radius: 10px;
}

.key {
  background: linear-gradient(180deg, #f8f9ff, #e5e5e5);
  width: 100%;
  height: 102px;
  font-size: 30px;
  border-radius: 12px;
}

.key.member {
  background: linear-gradient(180deg, #f8f9ff, #e5e5e5);
  width: 100%;
  height: 99px;
  font-size: 30px;
  border-radius: 12px;
}

.key:active {
  transform: translateY(2px) scale(.998);
  box-shadow: 0 4px 10px rgba(25, 20, 15, 0.06);
}

.key.wide {
  grid-column: span 2;
}

.key.wide.three {
  grid-column: span 3;
}

.key.enter {
  border-radius: 12px;
  background: linear-gradient(180deg, #16a34a, #059669);
  color: white;
  font-size: 30px;
}

.key.coupon {
  border-radius: 12px;
  background: linear-gradient(180deg, #ffae00fa, #a56e00);
  color: rgb(255, 255, 255);
  font-size: 30px;
}

.key.use-point {
  border-radius: 12px;
  background: linear-gradient(180deg, #006efffa, #0037a5);
  color: rgb(255, 255, 255);
  font-size: 30px;
}

.no-print {
  display: block;
}

.print-only {
  display: none;
}

.printable-area {
  background: white;
  color: black;
}
</style>
