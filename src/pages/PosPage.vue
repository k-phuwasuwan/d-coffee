<template>
  <q-page class="pos-page q-pa-md" style="background-color: wheat">
    <div class="pos-container">
      <div class="row no-wrap pos-body">
        <div class="col left-col">
          <div class="pos-header row items-center q-mb-md">
            <div>
              <q-btn style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'All' ? 'primary' : 'grey-10'" label="All" @click="setCategory('All')"
                unelevated />
              <q-btn style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Coffee' ? 'primary' : 'grey-10'" label="Coffee"
                @click="setCategory('Coffee')" unelevated />
              <q-btn style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Beverage' ? 'primary' : 'grey-10'" label="Beverage"
                @click="setCategory('Beverage')" unelevated />
              <q-btn style="font-size: 20px; padding: 15px; margin-left: 16px"
                :color="filterCategory === 'Bakery' ? 'primary' : 'grey-10'" label="Bakery"
                @click="setCategory('Bakery')" unelevated />
            </div>
            <q-card-actions align="center">
              <div class="text-h5">Total products: {{ filteredProducts.length }}</div>
            </q-card-actions>
            <div class="row items-center q-ml-md">
              <q-input dense outlined v-model="search" placeholder="ค้นหาสินค้า..." rounded debounce="300"
                hide-bottom-space />
            </div>
          </div>

          <q-card flat class="product-area">
            <q-card-section class="q-pa-sm product-list">
              <q-scroll-area style="height: 100%">
                <div class="product-grid">
                  <div v-for="p in filteredProducts" :key="p.id" class="product-cell">
                    <ProductCard :product="p" :amount="store.getAmount(p.id)" @select="store.selectProduct" />
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>
          </q-card>
        </div>

        <div class="col right-col">
          <q-card class="cart-card">
            <q-card-section class="row items-center justify-between q-px-md q-pt-md sticky-header">
              <div class="text-h5">Cart</div>
              <div class="row items-center">
                <q-btn size="sm" dense flat round icon="delete_sweep" @click="store.clearCart" title="Clear cart" />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="cart-list q-pa-none">
              <q-scroll-area style="height: 400px">
                <div class="cart-table">
                  <div v-for="item in store.productItems" :key="item.id" class="cart-row row items-center q-pa-sm">
                    <div class="col">
                      <div class="text-h6">{{ item.product.name }} <span v-if="item.product.size">— {{ item.product.size
                          }}</span></div>
                      <div class="text-h7">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-sm">
                      <q-btn dense flat round icon="remove" @click="store.decrease(item.id)" />
                      <div class="amount">{{ item.amount }}</div>
                      <q-btn dense flat round icon="add" @click="store.increase(item.id)" />
                      <div class="text-h6 q-ml-md">
                        {{ formatCurrency(item.product.price * item.amount) }}
                      </div>
                      <q-btn dense flat round icon="delete" @click="store.removeItem(item.id)" title="ลบ" />
                    </div>
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pt-md q-px-md">
              <div class="row items-center justify-between">
                <div class="column">
                  <div class="text-h5">สมาชิก: {{ memberName }}</div>
                  <div class="text-h5">จำนวนสินค้า: {{ store.totalItems }}</div>
                  <div class="text-h6">รวมเป็นเงิน</div>
                </div>
                <div class="text-h4">{{ formatCurrency(store.sumPrice) }}</div>
              </div>

              <div class="row q-mt-md" style="gap: 10px">
                <q-btn class="right-col-btn" label="เงินสด" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="สแกนจ่าย" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="สะสมคะแนน" color="primary" @click="findmember" />
                <q-btn class="right-col-btn" label="พักบิล" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="เรียกบิล" color="primary" @click="checkout" /> <q-btn
                  class="right-col-btn" label="สมัครสมาชิก" color="primary"
                  @click="router.push({ path: '/member_page' })" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-dialog v-model="showFindMemberDialog" persistent>
        <q-card>
          <q-card-section class="row items-center">
            <div>
              <div class="text-h4 flex flex-center">กรุณาระบุเบอร์สมาชิก</div>
              <div class="text-h5" style="
                  padding: 20px 0 0 0;
                  width: 100%;
                  height: 50px;
                  background-color: white;
                  text-align: center;
                ">
                {{ phoneNumber }}
              </div>
            </div>

          </q-card-section>

          <q-separator />

          <q-card-section class="row items-center q-pa-md justify-between" style="min-height: 300px">
            <div style="margin:0 auto;">
              <table border="1" style="min-height: 250px; min-width: 250px;">
                <tr>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="1" @click="insertPhoneNumber('1')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="2" @click="insertPhoneNumber('2')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="3" @click="insertPhoneNumber('3')" /></td>
                </tr>
                <tr>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="4" @click="insertPhoneNumber('4')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="5" @click="insertPhoneNumber('5')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="6" @click="insertPhoneNumber('6')" /></td>
                </tr>
                <tr>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="7" @click="insertPhoneNumber('7')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="8" @click="insertPhoneNumber('8')" /></td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="9" @click="insertPhoneNumber('9')" /></td>
                </tr>
                <tr>
                  <td colspan="2"><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white"
                      text-color="black" label="0" @click="insertPhoneNumber('0')" />
                  </td>
                  <td><q-btn style="width: 100%; height: 90px; font-size: 35px;" color="white" text-color="black"
                      label="<" @click="insertPhoneNumber('-')" /></td>
                </tr>
              </table>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ยกเลิก" @click="showFindMemberDialog = false; phoneNumber = ''" />
            <q-btn label="ตกลง" color="primary" @click="getmember" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showCheckoutDialog" persistent>
        <q-card style="min-width: 500px">
          <q-card-section class="row items-center q-pa-md">
            <div class="col">
              <div class="text-h6">ต้องการชำระเงินไหม?</div>
              <div class="text-subtitle2 q-mt-sm">
                ชำระเงินรวม {{ formatCurrency(store.sumPrice) }} ({{ store.totalItems }} ชิ้น)
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ยกเลิก" v-close-popup @click="showCheckoutDialog = false" />
            <q-btn label="ตกลง" color="primary" @click="confirmCheckout" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showEmptyCartDialog">
        <q-card style="min-width: 320px">
          <q-card-section class="q-pa-md">
            <div class="text-h6">ไม่สามารถทำรายการได้</div>
            <div class="text-subtitle2 q-mt-sm">ไม่มีสินค้าให้ชำระ</div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ปิด" v-close-popup @click="showEmptyCartDialog = false" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="store.showSizeDialog" persistent>
        <q-card style="min-width: 1000px; min-height: 400px;">
          <q-card-section>
            <div class="text-h4">เลือกขนาดสำหรับ: {{ store.selectedProduct?.name }}</div>
            <div class="text-subtitle1 q-mt-sm">เลือกรายการและราคาที่ต้องการ</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="row q-gutter-sm flex-center" style="gap:12px;">
              <q-btn v-if="store.selectedProduct?.prices" style="width: 31.66%; height: 300px;"
                @click="store.chooseSizeAndAdd('S')">
                <div class="text-h3">Small <br>
                  {{ formatCurrency(store.selectedProduct!.prices!.S) }}</div>
              </q-btn>

              <q-btn v-if="store.selectedProduct?.prices" style="width: 31.66%; height: 300px;"
                @click="store.chooseSizeAndAdd('M')">
                <div class="text-h3">Medium<br>
                  {{ formatCurrency(store.selectedProduct!.prices!.M) }}</div>
              </q-btn>

              <q-btn v-if="store.selectedProduct?.prices" style="width: 31.66%; height: 300px;"
                @click="store.chooseSizeAndAdd('L')">
                <div class="text-h3">Large<br>
                  {{ formatCurrency(store.selectedProduct!.prices!.L) }}</div>
              </q-btn>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ยกเลิก"
              @click="() => { store.showSizeDialog = false; store.selectedProduct = null; store.selectedSize = null; }" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import ProductCard from 'src/components/ProductCard.vue';
import { useProductStore } from 'src/stores/product-store';
import { useMemberStore } from 'src/stores/member-store';
import { useRouter } from 'vue-router';

const store = useProductStore();
const memberStore = useMemberStore();
const $q = useQuasar();
const search = ref('');
const filterCategory = ref<'All' | 'Coffee' | 'Beverage' | 'Bakery'>('All');
const showCheckoutDialog = ref(false);
const showEmptyCartDialog = ref(false);
const showFindMemberDialog = ref(false);
const memberName = ref('');
const phoneNumber = ref('');
const router = useRouter();

function setCategory(cat: 'All' | 'Coffee' | 'Beverage' | 'Bakery') {
  filterCategory.value = cat;
}

const products = computed(() => store.products);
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

function checkout() {
  if (store.productItems.length === 0) {
    showEmptyCartDialog.value = true;
    return;
  }
  showCheckoutDialog.value = true;
}

function confirmCheckout() {
  $q.notify({
    color: 'green-4',
    textColor: 'white',
    icon: 'cloud_done',
    message: 'Success!',
  });
  store.clearCart();
  memberName.value = '';
  showCheckoutDialog.value = false;
}

function findmember() {
  if (store.productItems.length === 0) {
    showEmptyCartDialog.value = true;
    return;
  }
  showFindMemberDialog.value = true;
}

function getmember() {
  if (phoneNumber.value.length !== 10) {
    $q.notify({
      message: 'กรุณากรอกเบอร์โทรศัพท์ให้ครบถ้วน',
      color: 'yellow-9',
      position: 'top',
    });
    return;
  }

  const member = memberStore.getMemberByPhone(phoneNumber.value);

  if (!member) {
    $q.notify({
      message: 'ไม่พบสมาชิกในระบบ',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  memberName.value = member.name;
  showFindMemberDialog.value = false;

}

function insertPhoneNumber(key: string) {
  if (key === '-' && phoneNumber.value.length > 0) {
    phoneNumber.value = phoneNumber.value.slice(0, -1);
    return;
  }
  if (phoneNumber.value.length < 10 && /^\d$/.test(key)) {
    phoneNumber.value += key;
  }
}
function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}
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
  background-color: wheat;
}

.product-list {
  flex: 1;
  min-height: 0;
  padding: 0.5rem;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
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
  height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  padding: 12px;
  text-transform: none;
  white-space: nowrap;
  overflow: hidden;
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
</style>
