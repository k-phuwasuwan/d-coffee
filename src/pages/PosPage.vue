<template>
  <q-page class="pos-page q-pa-md" style="background-color: wheat">
    <div class="pos-container">
      <div class="pos-header row items-center q-mb-md">
        <div class="text-h5">POS — Coffee Shop</div>
        <div class="row items-center q-ml-md">
          <q-input
            dense
            outlined
            v-model="search"
            placeholder="ค้นหาสินค้า..."
            rounded
            debounce="300"
            hide-bottom-space
          />
        </div>
      </div>

      <div class="row no-wrap pos-body">
        <div class="col left-col">
          <q-card flat class="product-area">
            <q-card-section class="q-pa-sm">
              <div class="product-grid">
                <div v-for="p in filteredProducts" :key="p.id" class="product-cell">
                  <ProductCard :product="p" :amount="getAmount(p.id)" @select="select" />
                </div>
              </div>
            </q-card-section>
            <q-separator />
            <q-card-actions align="center">
              <div class="text-subtitle2">Total products: {{ products.length }}</div>
            </q-card-actions>
          </q-card>
        </div>

        <div class="col right-col">
          <q-card class="cart-card">
            <q-card-section class="row items-center justify-between q-px-md q-pt-md sticky-header">
              <div class="text-h6">Cart</div>
              <div class="row items-center">
                <q-btn
                  size="sm"
                  dense
                  flat
                  round
                  icon="delete_sweep"
                  @click="clearCart"
                  title="Clear cart"
                />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="cart-list q-pa-none">
              <q-scroll-area style="height: 300px">
                <div class="cart-table">
                  <div
                    v-if="productItems.length === 0"
                    class="empty text-center q-pa-md empty-clickable"
                    @click="showEmptyCartDialog = true"
                  >
                    ตะกร้าว่าง — ลองคลิกสินค้าเพื่อเพิ่ม
                  </div>

                  <div
                    v-for="item in productItems"
                    :key="item.id"
                    class="cart-row row items-center q-pa-sm"
                  >
                    <div class="col">
                      <div class="text-subtitle1">{{ item.product.name }}</div>
                      <div class="text-caption">ราคา: {{ formatCurrency(item.product.price) }}</div>
                    </div>

                    <div class="row items-center no-wrap q-gutter-sm">
                      <q-btn dense flat round icon="remove" @click="decrease(item)" />
                      <div class="amount">{{ item.amount }}</div>
                      <q-btn dense flat round icon="add" @click="increase(item)" />
                      <div class="text-subtitle2 q-ml-md">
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
                  <div class="text-subtitle2">Total items: {{ totalItems }}</div>
                  <div class="text-caption">รวมเป็นเงิน</div>
                </div>
                <div class="text-h5">{{ formatCurrency(sumPrice) }}</div>
              </div>

              <div class="row q-mt-md">
                <q-btn label="Checkout" color="primary" class="full-width" @click="checkout" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-dialog v-model="showCheckoutDialog" persistent>
        <q-card style="min-width: 320px">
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
            <div class="text-h6">ตะกร้าว่าง</div>
            <div class="text-subtitle2 q-mt-sm">ลองคลิกสินค้าเพื่อเพิ่ม</div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-sm">
            <q-btn flat label="ปิด" v-close-popup @click="showEmptyCartDialog = false" />
            <q-btn
              label="ไปเลือกสินค้า"
              color="primary"
              flat
              @click="showEmptyCartDialog = false"
            />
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

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
}

let lastProductItemId = 1;

const $q = useQuasar();
const search = ref('');
const showCheckoutDialog = ref(false);
const showEmptyCartDialog = ref(false);

const products = ref<Product[]>([
  { id: 1, name: 'Coffee 1', price: 10, size: 'SML', image: 'product1.png' },
  { id: 2, name: 'Coffee 2', price: 10, size: 'SML', image: 'product2.png' },
  { id: 3, name: 'Coffee 3', price: 10, size: 'SML', image: 'product3.png' },
  { id: 4, name: 'Coffee 4', price: 10, size: 'SML', image: 'product4.png' },
  { id: 5, name: 'Coffee 5', price: 10, size: 'SML', image: 'product5.png' },
  { id: 6, name: 'Coffee 6', price: 10, size: 'SML', image: 'product6.png' },
  { id: 7, name: 'Coffee 7', price: 10, size: 'SML', image: 'product7.png' },
  { id: 8, name: 'Coffee 8', price: 10, size: 'SML', image: 'product8.png' },
  { id: 9, name: 'Coffee 9', price: 10, size: 'SML', image: 'product9.png' },
  { id: 10, name: 'Coffee 10', price: 10, size: 'SML', image: 'product10.png' },
  { id: 11, name: 'Coffee 11', price: 10, size: 'SML', image: 'product11.png' },
  { id: 12, name: 'Coffee 12', price: 10, size: 'SML', image: 'product12.png' },
  { id: 13, name: 'Coffee 13', price: 10, size: 'SML', image: 'product13.png' },
  { id: 14, name: 'Coffee 14', price: 10, size: 'SML', image: 'product14.png' },
  { id: 15, name: 'Coffee 15', price: 10, size: 'SML', image: 'product15.png' },
  { id: 16, name: 'Coffee 16', price: 10, size: 'SML', image: 'product16.png' },
  { id: 17, name: 'Coffee 17', price: 10, size: 'SML', image: 'product17.png' },
  { id: 18, name: 'Coffee 18', price: 10, size: 'SML', image: 'product18.png' },
  { id: 19, name: 'Coffee 19', price: 10, size: 'SML', image: 'product19.png' },
  { id: 20, name: 'Coffee 20', price: 10, size: 'SML', image: 'product20.png' },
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
  if (!search.value) return products.value;
  const q = search.value.toLowerCase();
  return products.value.filter((p) => p.name.toLowerCase().includes(q) || String(p.id) === q);
});

function getAmount(productId: number) {
  const it = productItems.value.find((x) => x.product.id === productId);
  return it ? it.amount : 0;
}
</script>

<style scoped>
.pos-page {
  display: flex;
  justify-content: center;
}

.pos-container {
  width: 1200px;
}

.pos-body {
  gap: 16px;
}

.left-col {
  flex: 1 1 68%;
  min-width: 0;
}

.right-col {
  flex: 0 0 360px;
}

.product-area {
  height: 100%;
  min-height: 540px;
  display: flex;
  flex-direction: column;
  background-color: wheat;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  align-items: start;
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
