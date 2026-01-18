<template>
  <q-page class="q-pa-md" style="background-color: #e2cfac">
    <div class="container">
      <div class="row no-wrap body">
        <div class=" col left-col">
          <q-card>
            <q-card-section class="row q-pa-sm" style="width: 100%; height: 450px; gap: 8px;">
              <q-img :src="url" style="height: 400px; max-width: 400px; margin: auto;"></q-img>
            </q-card-section>

            <q-separator />

            <q-card-section style="margin-bottom: 2px;">
              <div style="width: 100%;" class="keypad-grid">
                <q-btn tabindex="-1" class="key wide coupon" label="คูปอง" @click="showPromoDialog = true" />
                <q-btn tabindex="-1" class="key wide use-point" label="ใช้แต้ม" />
                <q-btn tabindex="-1" unelevated class="key widest enter" @click="checkout()">
                  <div class="enter-content">
                    <q-icon name="done" />
                    <span> Enter</span>
                  </div>
                </q-btn>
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
                        {{ formatCurrency(item.product.price * item.amount) }}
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
                  <div class="text-h5" v-if="selectedPromotion">
                    โปรโมชั่น: {{ selectedPromotion.name }}
                  </div>
                </div>
                <div class="text-h3"> {{ formatCurrency(sumPrice - discount) }}</div>
              </div>

            </q-card-section>
          </q-card>



          <q-dialog v-model="showPromoDialog">
            <q-card style="min-width: 300px">
              <q-card-section class="text-h6">
                เลือกโปรโมชั่น
              </q-card-section>

              <q-list bordered>
                <q-item v-for="p in promotionStore.promotions.filter(p => p.active)" :key="p.id" clickable
                  @click="applyPromotion(p)">
                  <q-item-section>{{ p.name }}</q-item-section>
                </q-item>
              </q-list>
            </q-card>
          </q-dialog>



        </div>
      </div>

      <!-- ใบเสร็จ -->
      <q-dialog v-model="showReport" persistent>
        <q-card style="width: 450px; border-radius: 15px;">
          <q-card-section class="bg-primary text-white row items-center no-print">
            <div class="text-h6"><q-btn icon="close" flat round dense v-close-popup @click="closeReport" />
              บันทึกการชำระเงิน </div>

          </q-card-section>

          <q-card-section class="q-pa-xl printable-area">
            <div class="text-center">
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

            <div class="print-only text-center q-mt-xl">
              <div class="q-mt-xl border-top q-pt-sm">ลงชื่อผู้รับเงิน</div>
            </div>
          </q-card-section>

          <q-card-actions align="center" class="no-print q-pb-lg">
            <q-btn unelevated color="secondary" icon="print" label="พิมพ์ใบเสร็จ" @click="printReport"
              class="q-px-lg" />
            <q-btn flat color="primary" label="ปิด" v-close-popup @click="closeReport" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-btn class="return" label="Return to Pos" @click="router.push('/pos_page')" />
      <br>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useCheckoutStore } from 'src/stores/checkout-store';
import { useRouter } from 'vue-router';
import { usePromotionStore } from 'src/stores/promotionStore'
import type { Promotion } from 'src/Models'
import { computed, ref } from 'vue';
import { usePosStore } from 'src/stores/pos-store';
import { useRecieptStore } from 'src/stores/recieptStore';
import type { Reciept } from 'src/Models';
import { useAuthStore } from 'src/stores/authStore';

const authStore = useAuthStore();
const recieptStore = useRecieptStore();
const showPromoDialog = ref(false)
const selectedPromotion = ref<Promotion | null>(null)
const url = ('qr.jpg')
const pos = usePosStore();

const promotionStore = usePromotionStore()

function applyPromotion(p: Promotion) {
  discount.value = 0
  selectedPromotion.value = null

  selectedPromotion.value = p

  if (p.type === 'PERCENT_DISCOUNT') {
    discount.value = Math.floor(
      pos.sumPrice * (p.percent ?? 0) / 100
    )
  }

  showPromoDialog.value = false
}

const checkoutStore = useCheckoutStore();
const router = useRouter();
const items = checkoutStore.productItems;
const member = checkoutStore.curMember;
const totalItems = checkoutStore.totalItems;
const sumPrice = checkoutStore.sumPrice;
const memberName = computed(() => member?.name ?? '');
const discount = ref(0);

const total = computed(() => (sumPrice - discount.value));

const showReport = ref(false);
const reportId = ref('');
const reportDate = ref('');
const currentUser = computed(() => authStore.user?.name || 'Admin');
const currentMem = ref(pos.curMember ?? 'พนักงาน');
const reportItems = ref<Array<{ name: string; amount: number; unit: string; total: number }>>([]);
const reportSummary = ref<{
  subTotal: number
  discount: number
  totalAmount: number
  cashReceived: number
  change: number
}>({
  subTotal: 0,
  discount: 0,
  totalAmount: 0,
  cashReceived: 0,
  change: 0,
})

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

function prepareReportSnapshot(cashGiven = 0) {
  const snapshot = items.map((it) => ({
    name: it.product.name + (it.product.size ? ` (${it.product.size})` : ''),
    amount: it.amount,
    unit: 'ชิ้น',
    total: it.product.price * it.amount,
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
  }

  reportId.value = String(Date.now())
  reportDate.value = new Date().toLocaleString('th-TH', { hour12: false })
  currentMem.value = pos.curMember ?? 'พนักงาน'
}

function checkout() {
  prepareReportSnapshot(total.value);
  const newReciept: Reciept = {
    id: reportId.value,
    date: reportDate.value,
    items: items.map(item => ({
      id: item.product.id,
      name: item.product.name,
      amount: item.amount,
      pricePerUnit: item.product.price,
      totalPrice: item.product.price * item.amount,
      size: item.product.size || '-'
    })),
    subTotal: reportSummary.value.subTotal,
    discount: reportSummary.value.discount,
    totalAmount: reportSummary.value.totalAmount,
    paymentMethod: 'qr',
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

function printReport() {
  window.print();
}

async function closeReport() {
  showReport.value = false;
  discount.value = 0;
  selectedPromotion.value = null;
  pos.clearMember();
  await router.push('/pos_page')
}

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

.key {
  background: linear-gradient(180deg, #f8f9ff, #e5e5e5);
  width: 100%;
  height: 102px;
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

.key.widest {
  grid-column: span 4;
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

.key q-icon {
  font-size: 20px;
}
</style>
