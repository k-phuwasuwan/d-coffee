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
                    <ProductCard :product="p" :amount="getAmount(p.id)" @select="selectProduct" />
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
                <q-btn size="sm" dense flat round icon="delete_sweep" @click="clearCart" title="Clear cart" />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="cart-list q-pa-none">
              <q-scroll-area style="height: 400px">
                <div class="cart-table">
                  <div v-for="item in productItems" :key="item.id" class="cart-row row items-center q-pa-sm">
                    <div class="col">
                      <div class="text-h6">{{ item.product.name }} <span v-if="item.product.size">— {{ item.product.size
                          }}</span></div>
                      <div class="text-h7">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-sm">
                      <q-btn dense flat round icon="remove" @click="decrease(item.id)" />
                      <div class="amount">{{ item.amount }}</div>
                      <q-btn dense flat round icon="add" @click="increase(item.id)" />
                      <div class="text-h6 q-ml-md">
                        {{ formatCurrency(item.product.price * item.amount) }}
                      </div>
                      <q-btn dense flat round icon="delete" @click="removeItem(item.id)" title="ลบ" />
                    </div>
                  </div>
                </div>
              </q-scroll-area>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pt-md q-px-md">
              <div class="row items-center justify-between">
                <div class="column">
                  <div style="width: 100%;" class="text-h5 row">สมาชิก: {{ memberName }}
                    <div class="row">
                      <q-btn size="sm" dense flat round icon="delete" @click="clearMember" float: right;
                        :disable="memberName == ''" />
                    </div>
                  </div>

                  <div class="text-h5">จำนวนสินค้า: {{ totalItems }}</div>
                  <div class="text-h6">รวมเป็นเงิน</div>
                </div>
                <div class="text-h4">{{ formatCurrency(sumPrice) }}</div>
              </div>

              <div class="row q-mt-md" style="gap: 10px">
                <q-btn class="right-col-btn key" label="เงินสด" color="primary" @click="checkout('cash')" />
                <q-btn class="right-col-btn key" label="สแกนจ่าย" color="primary" @click="checkout('qr')" />
                <q-btn class="right-col-btn key" label="สะสมคะแนน" color="primary" @click="findmember" />
                <q-btn class="right-col-btn key" label="พักบิล" color="primary" @click="storedBill(productItems)" />
                <q-btn class="right-col-btn key" :label="txtBill" color="primary" @click="recallBill" />
                <q-btn class="right-col-btn key" label="สมัครสมาชิก" color="primary"
                  @click="router.push({ path: '/member_page' })" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-dialog v-model="showFindMemberDialog" persistent>
        <q-card style="min-width: 500px; padding: 5px;">
          <q-card-section>
            <div class="text-h3" style="text-align: center;">กรุณาระบุเบอร์สมาชิก</div>
            <div class="text-h5" style="padding: 20px 0 0 0; text-align: center; height: 50px;"> {{ phoneNumber }}
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="row items-center q-pa-md justify-between" style="min-height: 300px">
            <div style="margin:0 auto;">
              <table border="1" style="min-height: 250px; min-width: 250px;">
                <tr>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="1"
                      @click="insertKeyPad('1')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="2"
                      @click="insertKeyPad('2')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="3"
                      @click="insertKeyPad('3')" /></td>
                </tr>
                <tr>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="4"
                      @click="insertKeyPad('4')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="5"
                      @click="insertKeyPad('5')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="6"
                      @click="insertKeyPad('6')" /></td>
                </tr>
                <tr>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="7"
                      @click="insertKeyPad('7')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="8"
                      @click="insertKeyPad('8')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="9"
                      @click="insertKeyPad('9')" /></td>
                </tr>
                <tr>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="X"
                      @click="insertKeyPad('x')" /></td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="0"
                      @click="insertKeyPad('0')" />
                  </td>
                  <td><q-btn class="numpad key" color="white" text-color="black" tabindex="-1" label="<"
                      @click="insertKeyPad('-')" /></td>
                </tr>
              </table>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions>
            <q-btn class="key" style="margin-top: 10px; width: 100%; font-size: 30px;" label="ตกลง" color="primary"
              @click="getmember" />
            <br>
            <q-btn class="key" style="margin-top: 10px; width: 100%; font-size: 30px;" label="ยกเลิก" color="red-10"
              @click="showFindMemberDialog = false; phoneNumber = ''" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showCheckoutDialogCash" persistent>
        <q-card style="min-width: 600px; padding: 5px;">
          <q-card-section class="row items-center q-pa-md">
            <div class="col">
              <div class="text-h4">ต้องการชำระเงินด้วยเงินสดไหม?</div>
              <div class="text-h5 q-mt-sm">
                ชำระเงินรวม {{ formatCurrency(sumPrice) }} ({{ totalItems }} ชิ้น)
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
                ชำระเงินรวม {{ formatCurrency(sumPrice) }} ({{ totalItems }} ชิ้น)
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

      <q-dialog v-model="showSizeDialog" persistent>
        <q-card style="min-width: 700px; min-height: 300px;">
          <q-card-section>
            <div class="text-h4">เลือกขนาดสำหรับ: {{ selectedProduct?.name }}</div>
            <div class="text-h5 q-mt-sm">เลือกรายการและราคาที่ต้องการ</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="row q-gutter-sm flex-center" style="gap:12px;">
              <q-btn v-if="selectedProduct?.prices" class="size-btn small key" @click="chooseSizeAndAdd('S')">
                <div class="text-h3">Small <br>
                  {{ formatCurrency(selectedProduct!.prices!.S) }}</div>
              </q-btn>

              <q-btn v-if="selectedProduct?.prices" class="size-btn medium key" @click="chooseSizeAndAdd('M')">
                <div class="text-h3">Medium<br>
                  {{ formatCurrency(selectedProduct!.prices!.M) }}</div>
              </q-btn>

              <q-btn v-if="selectedProduct?.prices" class="size-btn large key" @click="chooseSizeAndAdd('L')">
                <div class="text-h3">Large<br>
                  {{ formatCurrency(selectedProduct!.prices!.L) }}</div>
              </q-btn>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn style="margin-top: 10px; width: 100%; font-size: 40px;" label="ยกเลิก" color="red-10" class="key"
              @click="() => { showSizeDialog = false; selectedProduct = null; selectedSize = null; }" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useQuasar } from 'quasar';
import ProductCard from 'src/components/ProductCard.vue';
import { useProductStore } from 'src/stores/product-store';
import { useMemberStore } from 'src/stores/member-store';
import { useCheckoutStore } from 'src/stores/checkout-store';
import { useRouter } from 'vue-router';
import type { Member, Product } from 'src/Models';
//cho/////////////////////////////////////////////////////////////////////////
import type { Promotion } from 'src/Models';
const discount = ref(0);
const selectedPromotion = ref<Promotion | null>(null);
//cho/////////////////////////////////////////////////////////////////////////

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
}

let lastProductItemId = 1;
const store = useProductStore();
const memberStore = useMemberStore();
const checkoutStore = useCheckoutStore();
const $q = useQuasar();
const search = ref('');
const filterCategory = ref<'All' | 'Coffee' | 'Beverage' | 'Bakery'>('All');
const selectedSize = ref<'S' | 'M' | 'L' | null>(null);
const showCheckoutDialogCash = ref(false);
const showCheckoutDialogQR = ref(false);
const showEmptyCartDialog = ref(false);
const showFindMemberDialog = ref(false);
const showSizeDialog = ref(false);
const curMember = ref<Member>();
const memberName = ref('');
const phoneNumber = ref('');
const productItems = ref<ProductItem[]>([]);
const bill = ref<ProductItem[]>([]);
const selectedProduct = ref<Product | null>(null);
const router = useRouter();
const txtBill = ref('เรียกบิล');

function setCategory(cat: 'All' | 'Coffee' | 'Beverage' | 'Bakery') {
  filterCategory.value = cat;
}

const products = computed(() => store.products);
const totalItems = computed(() => {
  return productItems.value.reduce((acc, it) => acc + it.amount, 0);
});

const sumPrice = computed(() => {
  return productItems.value.reduce((acc, it) => acc + it.product.price * it.amount, 0);
});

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

function getAmount(productId: number) {
  return productItems.value.reduce(
    (acc, it) => (it.product.id === productId ? acc + it.amount : acc),
    0,
  );
}

function addToCart(product: Product, chosenSize?: string, finalPrice?: number) {
  const found = productItems.value.find(
    (it) => it.product.id === product.id && (it.product.size ?? '') === (chosenSize ?? ''),
  );

  if (found) {
    found.amount++;
  } else {
    const variant: Product = {
      ...product,
      price: finalPrice ?? product.price,
      size: chosenSize ?? undefined,
    };
    productItems.value.push({ id: lastProductItemId++, product: variant, amount: 1 });
  }
}

function chooseSizeAndAdd(sizeKey: 'S' | 'M' | 'L') {
  if (!selectedProduct.value) return;
  const price = selectedProduct.value.prices
    ? selectedProduct.value.prices[sizeKey]
    : selectedProduct.value.price;
  const label = sizeKey === 'S' ? 'Small' : sizeKey === 'M' ? 'Medium' : 'Large';
  addToCart(selectedProduct.value, label, price);
  showSizeDialog.value = false;
  selectedProduct.value = null;
  store.selectedSize = null;
}

function selectProduct(product: Product) {
  if (product.prices) {
    selectedProduct.value = product;
    store.selectedSize = 'S';
    showSizeDialog.value = true;
    return;
  }
  addToCart(product, undefined, product.price);
}

function increase(itemId: number) {
  const it = productItems.value.find((x) => x.id === itemId);
  if (it) it.amount++;
}

function decrease(itemId: number) {
  const it = productItems.value.find((x) => x.id === itemId);
  if (!it) return;
  if (it.amount > 1) it.amount--;
  else removeItem(itemId);
}

function removeItem(itemId: number) {
  productItems.value = productItems.value.filter((it) => it.id !== itemId);
}

function clearCart() {
  productItems.value = [];
}

function checkout(method: string) {
  if (productItems.value.length === 0) {
    showEmptyCartDialog.value = true;
    return;
  }

  if (method == 'qr') {
    showCheckoutDialogQR.value = true;
  } else {
    showCheckoutDialogCash.value = true;
  }
}

async function confirmCheckout(method: 'cash' | 'qr') {
  checkoutStore.setCheckoutData({
    productItems: productItems.value,
    curMember: curMember.value ?? null,
    totalItems: totalItems.value,
    sumPrice: sumPrice.value,
    discount: discount.value,                 // โช
    appliedPromotion: selectedPromotion.value, //โช
    method,
  });

  if (method === 'qr') {
    await router.push({ path: '/qr_page' });
  } else {
    await router.push({ path: '/cash_page' });
  }
}

function findmember() {
  if (showFindMemberDialog.value === true) {
    showFindMemberDialog.value = false
    return;
  }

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

  curMember.value = memberStore.getMemberByPhone(phoneNumber.value);

  if (!curMember.value) {
    $q.notify({
      message: 'ไม่พบสมาชิกในระบบ',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  memberName.value = curMember.value?.name;
  phoneNumber.value = '';
  showFindMemberDialog.value = false;
}

function clearMember() {
  memberName.value = ''
  curMember.value = undefined
}

function insertKeyPad(key: string) {
  if (key === '-' && phoneNumber.value.length > 0) {
    phoneNumber.value = phoneNumber.value.slice(0, -1);
    return;
  }
  if (key === 'x' && phoneNumber.value.length > 0) {
    phoneNumber.value = '';
    return;
  }
  if (phoneNumber.value.length < 10 && /^\d$/.test(key)) {
    phoneNumber.value += key;
  }
}

function storedBill(b: ProductItem[]) {
  if (bill.value.length === 1) {
    $q.notify({
      message: 'ไม่สามารถพักบิลได้เนื่องจากมีบิลค้างอยู่แล้ว',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  if (b.length === 0) {
    $q.notify({
      message: 'ไม่สามารถพักบิลได้เนื่องจากไม่มีสินค้าในรายการ',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  productItems.value = ([]);
  bill.value = b;
  txtBill.value = 'เรียกบิล (1)';
}

function recallBill() {
  if (bill.value.length === 0) {
    $q.notify({
      message: 'ไม่สามารถเรียกบิลได้เนื่องจากไม่มีบิลให้เรียก',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  if (productItems.value.length === 1) {
    $q.notify({
      message: 'ไม่สามารถเรียกบิลได้เนื่องจากมีสินค้าค้างอยู่ในรายการ',
      color: 'red-5',
      position: 'top',
    });
    return;
  }

  productItems.value = bill.value;
  bill.value = ([]);
  txtBill.value = 'เรียกบิล';
}

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2,
  });
}

function handleKeydown(e: KeyboardEvent) {
  if (!showFindMemberDialog.value) return;

  if (e.key >= '0' && e.key <= '9') {
    insertKeyPad(e.key);
    return;
  }

  if (e.key === 'Backspace') {
    insertKeyPad('-');
    return;
  }

  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation();

    getmember();
    showFindMemberDialog.value = false;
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
  /* background-color: #3a2f2a; */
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
  /* background: linear-gradient(180deg, #3cff3ffa, #0c9300); */
  color: #ffffff;
}

.size-btn.medium {
  background-color: #3B82F6;
  /* background: linear-gradient(180deg, #ffd900fa, #b34c02); */
  color: #ffffff;
}

.size-btn.large {
  background-color: #F97316;
  /* background: linear-gradient(180deg, #fc7e00fa, #f50800); */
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
