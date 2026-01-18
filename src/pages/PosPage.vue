<template>
  <q-page class="pos-page q-pa-md" style="background-color: #e2cfac">
    <div class="pos-container">
      <div class="row no-wrap pos-body">
        <div class="col left-col">
          <div class="pos-header row items-center q-mb-md">
            <div>
              <q-btn rounded class="key category" style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'All' ? 'primary' : 'grey-10'" label="All" @click="setCategory('All')"
                unelevated />
              <q-btn rounded class="key category" style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Coffee' ? 'primary' : 'grey-10'" label="Coffee"
                @click="setCategory('Coffee')" unelevated />
              <q-btn rounded class="key category" style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Beverage' ? 'primary' : 'grey-10'" label="Beverage"
                @click="setCategory('Beverage')" unelevated />
              <q-btn rounded class="key category" style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Bakery' ? 'primary' : 'grey-10'" label="Bakery"
                @click="setCategory('Bakery')" unelevated />
            </div>
            <q-card-actions align="center">
              <div class="text-h5">Total products: {{ filteredProducts.length }}</div>
            </q-card-actions>
            <div class="row items-center q-ml-md">
              <q-input dense outlined style="font-size: 20px;" color="brown-7" v-model="search"
                placeholder="ค้นหาสินค้า" rounded debounce="300" hide-bottom-space>
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>
          </div>

          <q-card flat class="product-area">
            <q-card-section class="q-pa-sm product-list">
              <q-scroll-area style="height: 100%">
                <div class="product-grid">
                  <div v-for="p in filteredProducts" :key="p.id" class="product-cell">
                    <ProductCard :product="p" :amount="pos.getAmount(p.id)" @select="pos.selectProduct" />
                  </div>
                </div>
                <br><br>
              </q-scroll-area>
            </q-card-section>
          </q-card>
        </div>

        <div class="col right-col">
          <q-card class="cart-card">
            <q-card-section class="row items-center justify-between q-px-md q-pt-md sticky-header"
              style="background-color: #f8f1e8;">
              <div class="text-h5">รายการสินค้า</div>
              <div class="row items-center">
                <q-btn size="sm" dense flat round icon="delete_sweep" @click="pos.clearCart" title="Clear cart" />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="cart-list q-pa-none">
              <q-scroll-area style="height: 400px">
                <div class="cart-table">
                  <div v-for="item in pos.productItems" :key="item.id" class="cart-row row items-center q-pa-sm">
                    <div class="col">
                      <div class="text-h6">{{ item.product.name }} <span v-if="item.product.size">— {{ item.product.size
                          }}</span></div>
                      <div class="text-h7">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-sm">
                      <q-btn dense flat round icon="remove" @click="pos.decrease(item.id)" />
                      <div class="amount">{{ item.amount }}</div>
                      <q-btn dense flat round icon="add" @click="pos.increase(item.id)" />
                      <div class="text-h6 q-ml-md">
                        {{ formatCurrency(item.product.price * item.amount) }}
                      </div>
                      <q-btn dense flat round icon="delete" @click="pos.removeItem(item.id)" title="ลบ" />
                    </div>
                    <q-badge v-if="item.isFree" color="green" class="q-ml-sm">
                      แถม
                    </q-badge>
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pt-md q-px-md">
              <div class="row items-center justify-between">
                <div class="column">
                  <div style="width: 100%;" class="text-h5 row">สมาชิก: {{ pos.memberName }}
                    <div class="row">
                      <q-btn size="sm" dense flat round icon="delete" @click="pos.clearMember"
                        :disable="!pos.memberName" />
                    </div>
                  </div>

                  <div class="text-h5">จำนวนสินค้า: {{ pos.totalItems }}</div>
                  <div class="text-h6">รวมเป็นเงิน</div>
                </div>
                <div class="text-h4">{{ formatCurrency(pos.sumPrice) }}</div>
              </div>

              <div class="row q-mt-md" style="gap: 10px">
                <q-btn class="right-col-btn key" label="เงินสด" color="primary" @click="checkout('cash')" />
                <q-btn class="right-col-btn key" label="สแกนจ่าย" color="primary" @click="checkout('qr')" />
                <q-btn class="right-col-btn key" label="สะสมคะแนน" color="primary" @click="toggleFindMember" />
                <q-btn class="right-col-btn key" label="พักบิล" color="primary" @click="storeBill" />
                <q-btn class="right-col-btn key" :label="pos.txtBill" color="primary" @click="recallBill" />
                <q-btn class="right-col-btn key" label="สมัครสมาชิก" color="primary"
                  @click="showMemberSubscribe = true" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-dialog v-model="showFindMemberDialog" persistent>
        <q-card style="min-width: 500px; padding: 5px;">
          <q-card-section>
            <div class="text-h3" style="text-align: center;">กรุณาระบุเบอร์สมาชิก</div>
            <div class="text-h5" style="padding: 20px 0 0 0; text-align: center; height: 50px;"> {{ pos.phoneNumber }}
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="row items-center q-pa-md justify-between" style="min-height: 300px">
            <div style="margin:0 auto;">
              <tbody>
                <table border="1" style="min-height: 250px; min-width: 250px;">
                  <tr>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="1"
                        @click="pos.insertPhoneNumber('1')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="2"
                        @click="pos.insertPhoneNumber('2')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="3"
                        @click="pos.insertPhoneNumber('3')" /></td>
                  </tr>
                  <tr>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="4"
                        @click="pos.insertPhoneNumber('4')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="5"
                        @click="pos.insertPhoneNumber('5')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="6"
                        @click="pos.insertPhoneNumber('6')" /></td>
                  </tr>
                  <tr>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="7"
                        @click="pos.insertPhoneNumber('7')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="8"
                        @click="pos.insertPhoneNumber('8')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="9"
                        @click="pos.insertPhoneNumber('9')" /></td>
                  </tr>
                  <tr>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="X"
                        @click="pos.insertPhoneNumber('x')" /></td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="0"
                        @click="pos.insertPhoneNumber('0')" />
                    </td>
                    <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="<"
                        @click="pos.insertPhoneNumber('-')" /></td>
                  </tr>
                </table>
              </tbody>

            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions>
            <q-btn class="key" style="margin-top: 10px; width: 100%; font-size: 30px;" label="ตกลง" color="primary"
              @click="confirmMember" />
            <br>
            <q-btn class="key" style="margin-top: 10px; width: 100%; font-size: 30px;" label="ยกเลิก" color="red-10"
              @click="cancelFindMember" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showCheckoutDialogCash" persistent>
        <q-card style="min-width: 600px; padding: 5px;">
          <q-card-section class="row items-center q-pa-md">
            <div class="col">
              <div class="text-h4">ต้องการชำระเงินด้วยเงินสดไหม?</div>
              <div class="text-h5 q-mt-sm">
                ชำระเงินรวม {{ formatCurrency(pos.sumPrice) }} ({{ pos.totalItems }} ชิ้น)
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ตกลง" color="primary" v-close-popup
              @click="confirmCheckout('cash')" />
            <br>
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ยกเลิก" color="red-10"
              @click="showCheckoutDialogCash = false" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showCheckoutDialogQR" persistent>
        <q-card style="min-width: 600px; padding: 5px;">
          <q-card-section class="row items-center q-pa-md">
            <div class="col">
              <div class="text-h4">ต้องการชำระเงินด้วยการสแกนจ่ายไหม?</div>
              <div class="text-h5 q-mt-sm">
                ชำระเงินรวม {{ formatCurrency(pos.sumPrice) }} ({{ pos.totalItems }} ชิ้น)
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ตกลง" color="primary" v-close-popup
              @click="confirmCheckout('qr')" />
            <br>
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ยกเลิก" color="red-10"
              @click="showCheckoutDialogQR = false" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showEmptyCartDialog">
        <q-card style="min-width: 600px; min-height: 200px">
          <q-card-section class="q-pa-md">
            <div class="text-h4">ไม่สามารถทำรายการได้</div>
            <div class="text-h5 q-mt-sm">ไม่มีสินค้าให้ชำระ</div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn class="key" style="margin-top: 10px; width: 100%; font-size: 30px;" label="ปิด" color="red-10"
              v-close-popup @click="showEmptyCartDialog = false" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="pos.showSizeDialog" persistent>
        <q-card style="min-width: 700px; min-height: 300px;">
          <q-card-section>
            <div class="text-h4">เลือกขนาดสำหรับ: {{ pos.selectedProduct?.name }}</div>
            <div class="text-h5 q-mt-sm">เลือกรายการและราคาที่ต้องการ</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="row q-gutter-sm flex-center" style="gap:12px;">
              <q-btn v-if="pos.selectedProduct?.prices" class="size-btn small key" @click="pos.chooseSizeAndAdd('S')">
                <div class="text-h3">Small <br>
                  {{ formatCurrency(pos.selectedProduct!.prices!.S) }}</div>
              </q-btn>

              <q-btn v-if="pos.selectedProduct?.prices" class="size-btn medium key" @click="pos.chooseSizeAndAdd('M')">
                <div class="text-h3">Medium<br>
                  {{ formatCurrency(pos.selectedProduct!.prices!.M) }}</div>
              </q-btn>

              <q-btn v-if="pos.selectedProduct?.prices" class="size-btn large key" @click="pos.chooseSizeAndAdd('L')">
                <div class="text-h3">Large<br>
                  {{ formatCurrency(pos.selectedProduct!.prices!.L) }}</div>
              </q-btn>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ยกเลิก" color="red-10" class="key"
              @click="() => { pos.showSizeDialog = false; pos.selectedProduct = null; pos.selectedSize = null; }" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>

  <q-dialog v-model="showMemberSubscribe">
    <q-card style="min-width: 500px">
      <q-card-section class="bg-brown-9 text-white">
        <div class="text-h6">สมัครสมาชิก</div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <q-input filled style="padding-top:5px ;" color="brown-9" v-model="Mname" label="ชื่อสมาชิก :" lazy-rules
          :rules="[val => val && val.length > 0 || 'โปรดใส่ชื่อสมาชิก*']" />
        <q-input filled color="brown-9" v-model="tel" label="เบอร์โทร* :" :rules="[val => !!val || 'จำเป็นต้องกรอก',
        val => /^0[0-9]{9}$/.test(val) || 'รูปแบบเบอร์โทรไม่ถูกต้อง']" mask="##########" />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn style="color:firebrick;" flat label="Cancel" @click="onReset" />
        <q-btn class="bg-brown-9 text-white" label="Subscribe!" @click="subscribe" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>


<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useQuasar } from 'quasar';
import ProductCard from 'src/components/ProductCard.vue';
import { useProductStore } from 'src/stores/product-store';
import { useCheckoutStore } from 'src/stores/checkout-store';
import { usePosStore } from 'src/stores/pos-store';
import { useRouter } from 'vue-router';
import { useMemberStore } from 'src/stores/member-store';


const productStore = useProductStore();
const pos = usePosStore();
const checkoutStore = useCheckoutStore();
const $q = useQuasar();
const router = useRouter();
const memberStore = useMemberStore();

const search = ref('');
const id = ref(0);
const tel = ref('');
const point = ref(0);
const Mname = ref('');
const filterCategory = ref<'All' | 'Coffee' | 'Beverage' | 'Bakery'>('All');

const showCheckoutDialogCash = ref(false);
const showCheckoutDialogQR = ref(false);
const showEmptyCartDialog = ref(false);
const showMemberSubscribe = ref(false);
const showFindMemberDialog = ref(false);

const products = computed(() => productStore.products);

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase();
  return products.value.filter((p) => {
    const inCategory =
      filterCategory.value === 'All' ||
      (filterCategory.value === 'Coffee' && p.category === 'Coffee') ||
      (filterCategory.value === 'Beverage' && p.category === 'Beverage') ||
      (filterCategory.value === 'Bakery' && p.category === 'Bakery');
    const matchesSearch = !q || p.name.toLowerCase().includes(q) || String(p.id) === q;
    return inCategory && matchesSearch;
  });
});

function setCategory(cat: 'All' | 'Coffee' | 'Beverage' | 'Bakery') {
  filterCategory.value = cat;
}

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

function toggleFindMember() {
  if (showFindMemberDialog.value) {
    showFindMemberDialog.value = false;
    return;
  }

  if (pos.productItems.length === 0) {
    showEmptyCartDialog.value = true;
    return;
  }

  showFindMemberDialog.value = true;
}

function confirmMember() {
  const ok = pos.setMemberByPhone();
  if (!ok) {
    $q.notify({ message: 'ไม่พบสมาชิกในระบบ หรือ เบอร์ไม่ครบถ้วน', color: 'red-5', position: 'top', });
    return;
  }
  showFindMemberDialog.value = false;
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function onReset() {
  id.value = 0;
  Mname.value = '';
  tel.value = '';
  showMemberSubscribe.value = false;
}

function subscribe() {
  memberStore.addMember({ id: id.value, name: Mname.value, phone: tel.value, point: point.value, register: getToday() })
  onReset();
  $q.notify({ type: 'positive', message: 'บันทึกสำเร็จ', position: 'top' });
}


function cancelFindMember() {
  showFindMemberDialog.value = false;
  pos.phoneNumber = '';
}

function storeBill() {
  const res = pos.storeCurrentBill();
  if (!res.ok) {
    $q.notify({ message: res.message ?? 'เกิดข้อผิดพลาด', color: 'red-5', position: 'top', });
    return;
  }
  $q.notify({ message: 'พักบิลเรียบร้อย', color: 'green-4', position: 'top', });
}

function recallBill() {
  const res = pos.recallStoredBill();
  if (!res.ok) {
    $q.notify({ message: res.message ?? 'เกิดข้อผิดพลาด', color: 'red-5', position: 'top', });
    return;
  }
  $q.notify({ message: 'เรียกบิลเรียบร้อย', color: 'green-4', position: 'top', });
}

function checkout(method: 'cash' | 'qr') {
  if (pos.productItems.length === 0) {
    showEmptyCartDialog.value = true;
    return;
  }

  if (method === 'qr') {
    showCheckoutDialogQR.value = true;
  } else {
    showCheckoutDialogCash.value = true;
  }
}

async function confirmCheckout(method: 'cash' | 'qr') {
  checkoutStore.setCheckoutData(pos.getCheckoutPayload(method));

  if (method === 'qr') {
    await router.push({ path: '/qr_page' });
  } else {
    await router.push({ path: '/cash_page' });
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (!showFindMemberDialog.value) return;

  if (e.key >= '0' && e.key <= '9') {
    e.preventDefault();
    pos.insertPhoneNumber(e.key);
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    pos.insertPhoneNumber('-');
    return;
  }

  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    confirmMember();
    return;
  }
}

watch(showFindMemberDialog, (open) => {
  if (open) {
    window.addEventListener('keydown', handleKeydown);
  } else {
    window.removeEventListener('keydown', handleKeydown);
  }
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.pos-page {
  height: 90vh;
  overflow: hidden;
  display: flex;
  justify-content: center;
}

.pos-container {
  width: 1600px;
  height: calc(100vh - 32px);
}

.pos-body {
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
  flex: 0 0 600px;
}

.product-area {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: #f8f1e8;
  border-radius: 20px;
  padding: 12px;
}

.product-list {
  flex-grow: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(1px, 100%));
  gap: 12px;
  align-items: start;
  padding: 8px;
}

.product-cell {
  display: flex;
}

.empty-clickable {
  cursor: pointer;
  border-radius: 8px;
  transition:
    background 0.12s ease,
    transform 0.12s ease;
}

.empty-clickable:hover {
  background: rgba(0, 0, 0, 0.03);
  transform: translateY(-2px);
}

.cart-card {
  position: sticky;
  top: 16px;
}

.sticky-header {
  background: white;
  z-index: 2;
  position: sticky;
  top: 0;
}

.cart-list {
  padding: 0;
}

.cart-row {
  border-bottom: 1px dashed rgba(0, 0, 0, 0.06);
}

.cart-thumb img {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 6px;
}

.amount {
  min-width: 28px;
  text-align: center;
  font-size: 25px;
}

.key.right-col-btn.bg-primary {
  background: #6f4e37 !important;
  color: #fffaf5 !important;
}

.right-col-btn {
  width: 32%;
  height: 60px;
  font-size: 25px;
}

.flex {
  display: flex;
}

.flex-center {
  justify-content: center;
  align-items: center;
}

.size-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 10px;
  padding: 12px;
  overflow: hidden;
  width: 30%;
  height: 225px;
}

.size-btn.small {
  background-color: #22C55E;
  color: #ffffff;
}

.size-btn.medium {
  background-color: #3B82F6;
  color: #ffffff;
}

.size-btn.large {
  background-color: #F97316;
  color: #ffffff;
}

.key:active {
  transform: translateY(2px) scale(.998);
  box-shadow: 0 4px 10px rgba(25, 20, 15, 0.06);
}

.numpad {
  width: 100%;
  height: 90px;
  font-size: 35px;
}

@media (max-width: 1100px) {
  .pos-container {
    width: 100%;
    padding: 8px;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .right-col {
    display: none;
  }
}

@media (max-width: 640px) {
  .product-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}

/*===Med===*/
/* ===== CATEGORY BUTTON ===== */
/* พื้นหลังก่อนกด */
.key.category.bg-grey-10 {
  background: #efe6dc !important;
  color: #3a2f2a !important;
}

.key.category.bg-primary {
  background: #6f4e37 !important;
  color: #fffaf5 !important;
}

.key.category {
  box-shadow: none;
  transition: all .15s ease;
}

.key.category:hover {
  filter: brightness(0.97);
}

/* ตะกร้าสินค้า */
.cart-card {
  background-color: #f8f1e8;
  border-radius: 22px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .12);
  border: 1px solid #eadfce;
}

/* ค้นหาสินค้า */
:deep(.q-field--outlined .q-field__control::before) {
  border-color: #6f4e37;
  background-color: white;
  border-width: 2px;
}
</style>
