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
                    <ProductCard :product="p" :amount="getAmount(p.id)" @select="select" />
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
                <q-btn size="sm" dense flat round icon="delete_sweep" @click="clearCart" title="Clear cart" />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="cart-list q-pa-none">
              <q-scroll-area style="height: 300px">
                <div class="cart-table">
                  <div v-for="item in productItems" :key="item.id" class="cart-row row items-center q-pa-sm">
                    <div class="col">
                      <div class="text-h6">{{ item.product.name }}</div>
                      <div class="text-h7">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-sm">
                      <q-btn dense flat round icon="remove" @click="decrease(item)" />
                      <div class="amount">{{ item.amount }}</div>
                      <q-btn dense flat round icon="add" @click="increase(item)" />
                      <div class="text-h6 q-ml-md">
                        {{ formatCurrency(item.product.price * item.amount) }}
                      </div>
                      <q-btn dense flat round icon="delete" @click="removeItem(item)" title="ลบ" />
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
                  <div class="text-h5">จำนวนสินค้า: {{ totalItems }}</div>
                  <div class="text-h6">รวมเป็นเงิน</div>
                </div>
                <div class="text-h4">{{ formatCurrency(sumPrice) }}</div>
              </div>

              <div class="row q-mt-md" style="gap: 10px">
                <q-btn class="right-col-btn" label="เงินสด" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="สแกนจ่าย" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="สะสมคะแนน" color="primary" @click="findmember" />
                <q-btn class="right-col-btn" label="พักบิล" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="เรียกบิล" color="primary" @click="checkout" />
                <q-btn class="right-col-btn" label="สมัครสมาชิก" color="primary" @click="checkout" />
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

          <q-card-section class="row items-center q-pa-md justify-between">
            <div style="margin:0 auto;">
              <table border="1" style="">
                <tr>
                  <td><q-btn color="white" text-color="black" label="1" @click="insertPhoneNumber('1')" /></td>
                  <td><q-btn color="white" text-color="black" label="2" @click="insertPhoneNumber('2')" /></td>
                  <td><q-btn color="white" text-color="black" label="3" @click="insertPhoneNumber('3')" /></td>
                </tr>
                <tr>
                  <td><q-btn color="white" text-color="black" label="4" @click="insertPhoneNumber('4')" /></td>
                  <td><q-btn color="white" text-color="black" label="5" @click="insertPhoneNumber('5')" /></td>
                  <td><q-btn color="white" text-color="black" label="6" @click="insertPhoneNumber('6')" /></td>
                </tr>
                <tr>
                  <td><q-btn color="white" text-color="black" label="7" @click="insertPhoneNumber('7')" /></td>
                  <td><q-btn color="white" text-color="black" label="8" @click="insertPhoneNumber('8')" /></td>
                  <td><q-btn color="white" text-color="black" label="9" @click="insertPhoneNumber('9')" /></td>
                </tr>
                <tr>
                  <td colspan="2"><q-btn style="width: 100%;" color="white" text-color="black" label="0"
                      @click="insertPhoneNumber('0')" />
                  </td>
                  <td><q-btn color="white" text-color="black" label="<" @click="insertPhoneNumber('-')" /></td>
                </tr>
              </table>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ยกเลิก" @click="showFindMemberDialog = false" />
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
                ชำระเงินรวม {{ formatCurrency(sumPrice) }} ({{ totalItems }} ชิ้น)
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
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import ProductCard from 'src/components/ProductCard.vue';
import type { Product } from 'src/Models';
import { useQuasar } from 'quasar';
import { useMemberStore } from 'src/stores/member-store';

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
}

let lastProductItemId = 1;

const $q = useQuasar();
const search = ref('');
const filterCategory = ref<'All' | 'Coffee' | 'Beverage' | 'Bakery'>('All');
const showCheckoutDialog = ref(false);
const showEmptyCartDialog = ref(false);
const showFindMemberDialog = ref(false);
const memberName = ref('');
const phoneNumber = ref('');
const memberStore = useMemberStore();
function setCategory(cat: 'All' | 'Coffee' | 'Beverage' | 'Bakery') {
  filterCategory.value = cat;
}

const products = ref<Product[]>([
  { id: 1, name: 'Latte', price: 40, size: 'SML', image: 'coffee1.png' },
  { id: 2, name: 'Americano', price: 40, size: 'SML', image: 'coffee2.png' },
  { id: 3, name: 'Espresso', price: 40, size: 'SML', image: 'coffee3.png' },
  { id: 4, name: 'Macchiato', price: 45, size: 'SML', image: 'coffee4.png' },
  { id: 5, name: 'Cappuccino', price: 45, size: 'SML', image: 'coffee5.png' },
  { id: 6, name: 'Mocha', price: 45, size: 'SML', image: 'coffee6.png' },
  { id: 7, name: 'Flat White', price: 45, size: 'SML', image: 'coffee7.png' },
  { id: 8, name: 'Caramel Macchiato', price: 50, size: 'SML', image: 'coffee8.png' },
  { id: 9, name: 'Vanilla Latte', price: 50, size: 'SML', image: 'coffee9.png' },
  { id: 10, name: 'Hazelnut Latte', price: 50, size: 'SML', image: 'coffee10.png' },
  { id: 11, name: 'Iced Latte', price: 55, size: 'SML', image: 'coffee11.png' },
  { id: 12, name: 'Iced Americano', price: 50, size: 'SML', image: 'coffee12.png' },
  { id: 13, name: 'Iced Mocha', price: 55, size: 'SML', image: 'coffee13.png' },
  { id: 14, name: 'Iced Cappuccino', price: 55, size: 'SML', image: 'coffee14.png' },
  { id: 15, name: 'Caramel Frappe', price: 60, size: 'SML', image: 'coffee15.png' },
  { id: 16, name: 'Mocha Frappe', price: 60, size: 'SML', image: 'coffee16.png' },
  { id: 17, name: 'Espresso Frappe', price: 60, size: 'SML', image: 'coffee17.png' },
  { id: 18, name: 'Affogato', price: 65, size: 'SML', image: 'coffee18.png' },
  { id: 19, name: 'Thai Milk Tea', price: 40, size: 'SML', image: 'beverage1.png' },
  { id: 20, name: 'Green Tea Latte', price: 45, size: 'SML', image: 'beverage2.png' },
  { id: 21, name: 'Cocoa', price: 50, size: 'SML', image: 'beverage3.png' },
  { id: 22, name: 'Iced Cocoa', price: 40, size: 'SML', image: 'beverage4.png' },
  { id: 23, name: 'Matcha Latte', price: 45, size: 'SML', image: 'beverage5.png' },
  { id: 24, name: 'Honey Lemon Tea', price: 40, size: 'SML', image: 'beverage6.png' },
  { id: 25, name: 'Peach Tea', price: 45, size: 'SML', image: 'beverage7.png' },
  { id: 26, name: 'Earl Grey Tea', price: 45, size: 'SML', image: 'beverage8.png' },
  { id: 27, name: 'Boba Milk Tea', price: 45, size: 'SML', image: 'beverage9.png' },
  { id: 28, name: 'Lemon Tea', price: 50, size: 'SML', image: 'beverage10.png' },
  { id: 29, name: 'Strawberry Smoothie', price: 60, size: 'SML', image: 'beverage11.png' },
  { id: 30, name: 'Blueberry Smoothie', price: 60, size: 'SML', image: 'beverage12.png' },
  { id: 31, name: 'Mango Smoothie', price: 60, size: 'SML', image: 'beverage13.png' },
  { id: 32, name: 'Banana Milk', price: 45, size: 'SML', image: 'beverage14.png' },
  { id: 33, name: 'Fresh Milk', price: 35, size: 'SML', image: 'beverage15.png' },
  { id: 34, name: 'Cheesecake', price: 75, size: 'SML', image: 'bakery1.png' },
  { id: 35, name: 'Blueberry Cheesecake', price: 80, size: 'SML', image: 'bakery2.png' },
  { id: 36, name: 'Chocolate Cake', price: 70, size: 'SML', image: 'bakery3.png' },
  { id: 37, name: 'Red Velvet Cake', price: 75, size: 'SML', image: 'bakery4.png' },
  { id: 38, name: 'Carrot Cake', price: 70, size: 'SML', image: 'bakery5.png' },
  { id: 39, name: 'Tiramisu', price: 80, size: 'SML', image: 'bakery6.png' },
  { id: 40, name: 'Brownie', price: 55, size: 'SML', image: 'bakery7.png' },
  { id: 41, name: 'Croissant', price: 45, size: 'SML', image: 'bakery8.png' },
  { id: 42, name: 'Butter Cake', price: 50, size: 'SML', image: 'bakery9.png' },
  { id: 43, name: 'Banana Cake', price: 45, size: 'SML', image: 'bakery10.png' },
  { id: 44, name: 'Lemon Tart', price: 65, size: 'SML', image: 'bakery11.png' },
  { id: 45, name: 'Apple Pie', price: 70, size: 'SML', image: 'bakery12.png' },
  { id: 46, name: 'Chocolate Muffin', price: 45, size: 'SML', image: 'bakery13.png' },
  { id: 47, name: 'Vanilla Cupcake', price: 40, size: 'SML', image: 'bakery14.png' },
  { id: 48, name: 'Cookies', price: 35, size: 'SML', image: 'bakery15.png' },
  { id: 49, name: 'Almond Cookies', price: 40, size: 'SML', image: 'bakery16.png' },
  { id: 50, name: 'Macaron', price: 30, size: 'SML', image: 'bakery17.png' },
  { id: 51, name: 'Cinnamon Roll', price: 55, size: 'SML', image: 'bakery18.png' },
  { id: 52, name: 'Donut', price: 30, size: 'SML', image: 'bakery19.png' },
]);

const productItems = ref<ProductItem[]>([]);

function select(product: Product) {
  const found = productItems.value.find((it) => it.product.id === product.id);
  if (found) {
    found.amount++;
  } else {
    productItems.value.push({ id: lastProductItemId++, product: product, amount: 1 });
  }
}

function increase(item: ProductItem) {
  item.amount++;
}
function decrease(item: ProductItem) {
  if (item.amount > 1) item.amount--;
  else removeItem(item);
}
function removeItem(item: ProductItem) {
  productItems.value = productItems.value.filter((it) => it.id !== item.id);
}
function clearCart() {
  productItems.value = [];
}
function checkout() {
  if (productItems.value.length === 0) {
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
  clearCart();
  showCheckoutDialog.value = false;
}
function findmember() {
  if (productItems.value.length === 0) {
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

const sumPrice = computed(() => {
  return productItems.value.reduce((acc, it) => acc + it.product.price * it.amount, 0);
});

const totalItems = computed(() => {
  return productItems.value.reduce((acc, it) => acc + it.amount, 0);
});

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase();
  return products.value.filter((p) => {
    const inCategory =
      filterCategory.value === 'All' ||
      (filterCategory.value === 'Coffee' && p.id <= 18) ||
      (filterCategory.value === 'Beverage' && p.id >= 19 && p.id <= 33) ||
      (filterCategory.value === 'Bakery' && p.id >= 34);

    const matchesSearch = !q || p.name.toLowerCase().includes(q) || String(p.id) === q;
    return inCategory && matchesSearch;
  });
});

function getAmount(productId: number) {
  const it = productItems.value.find((x) => x.product.id === productId);
  return it ? it.amount : 0;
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
