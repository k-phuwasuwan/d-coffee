<template>
  <q-page class="q-pa-md bg-soft-gray" style="background-color: #e2cfac">
    <div>
      <q-input v-model="search" rounded outlined dense placeholder="ค้นหาสินค้า..." class="search-bar">
        <template #prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <div class="category-bar">
        <span v-for="c in categories" :key="c" class="category-item" :class="{ active: selectedCategory === c }"
          @click="selectedCategory = c">
          {{ c }}
        </span>
      </div>

      <q-scroll-area style="height: 685px">
        <div class="row q-col-gutter-md q-row-gutter-md">
          <div class="col-3" v-for="p in filteredProduct" :key="p.id">
            <ProductphotoCard :product="p" @view="store.openProductDialog" />
          </div>
        </div>
      </q-scroll-area>

      <q-dialog v-model="store.showSizeDialog">
        <q-card style="width: 650px; border-radius: 16px">
          <div class="row">
            <div class="col-6"><q-img v-if="store.selectedProduct" :src="store.selectedProduct.image" ratio="1" />


            </div>
            <div class="col-6"><q-card-section v-if="store.selectedProduct?.ingredients?.length">
                <q-card-section class="text-center">
                  <div class="text-h6">{{ store.selectedProduct?.name }}</div>

                  <div class="text-h5 text-weight-bold q-mt-xs">
                    {{ formatCurrency(finalPrice) }}
                  </div>

                  <div class="text-caption text-grey">
                    ราคาเริ่มต้น {{ formatCurrency(basePrice) }}
                  </div>
                </q-card-section>
                <div class="text-subtitle2 q-mb-sm">ส่วนผสม</div>

                <q-chip v-for="(ing, i) in store.selectedProduct.ingredients" :key="i" dense color="brown-2"
                  text-color="brown-9" icon="list_alt" class="q-mr-xs q-mb-xs">
                  {{ ing }}
                </q-chip>
              </q-card-section>

              <q-card-section v-if="store.selectedProduct?.prices">
                <div class="text-subtitle2 q-mb-xs">ขนาดแก้ว</div>

                <q-btn-toggle v-model="store.selectedSize" toggle-color="primary" spread :options="sizeOptions" />
              </q-card-section>

              <div v-if="store.selectedProduct" class="q-pa-sm">
                <q-chip v-for="m in stockStore.missingIngredients(store.selectedProduct?.ingredients ?? [])" :key="m"
                  color="red-2" text-color="red-9" icon="error" dense class="q-mr-xs q-mb-xs">
                  {{ m }}
                </q-chip>
              </div>
            </div>
          </div>
          <div> <q-card-actions align="center">
              <q-btn flat label="close" v-close-popup @click="closeDialog" />
            </q-card-actions></div>



        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ProductphotoCard from 'src/components/ProductphotoCard.vue';
import { useProductStore } from 'src/stores/product-store';
import { useStockStore } from 'src/stores/stockStore';
import type { Product } from 'src/Models';

type ProductWithStatus = Product & {
  status: 'in' | 'out';
};
const store = useProductStore();
const stockStore = useStockStore();
const search = ref('');
const categories = ['All', 'Coffee', 'Beverage', 'Bakery'];
const selectedCategory = ref('All');
const basePrice = computed(() => {
  const p = store.selectedProduct;
  if (!p) return 0;

  if (p.prices) {
    return Math.min(...Object.values(p.prices));
  }

  return p.price ?? 0;
});
const sizeOptions = computed(() => {
  if (!store.selectedProduct?.prices) return [];
  const keys: Array<'S' | 'M' | 'L'> = ['S', 'M', 'L'];
  return keys.map((k) => {
    const v = store.selectedProduct!.prices![k];
    return {
      label: `${k}  ${formatCurrency(v)}`,
      value: k
    };
  });
});
const filteredProduct = computed<ProductWithStatus[]>(() => {
  let list = store.products.map<ProductWithStatus>(p => ({
    ...p,
    status: stockStore.hasEnoughIngredients(p.ingredients)
      ? 'in'
      : 'out'
  }));

  if (selectedCategory.value !== 'All') {
    list = list.filter(p => p.category === selectedCategory.value);
  }

  if (search.value) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(search.value.toLowerCase())
    );
  }

  list.sort((a, b) => {
    if (a.status === b.status) return 0;
    return a.status === 'in' ? -1 : 1;
  });

  return list;
});

const finalPrice = computed(() => {
  if (!store.selectedProduct) return 0;
  if (store.selectedProduct.prices && store.selectedSize) {
    const key = store.selectedSize;
    return store.selectedProduct.prices[key] ?? store.selectedProduct.price;
  }
  return store.selectedProduct.price ?? 0;
});
function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0
  });
}
function closeDialog() {
  store.showSizeDialog = false;
  store.selectedProduct = null;
  store.selectedSize = null;
}
</script>

<style scoped>
.category-bar {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.category-item {
  padding: 6px 16px;
  border-radius: 999px;
  color: #333;
  cursor: pointer;
  font-size: 14px;
  transition: 0.25s;
  background: white;
}

.category-item.active {
  background: #f8beaf;
  color: white;
  font-weight: 500;
}

.search-bar {
  max-width: 800px;
  margin: 0 auto 10px;
  /* background: white; */
}


.bg-soft-gray {
  background-color: #f5f5f5;
}

.page-root {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.q-field--outlined .q-field__control::before) {
  border-color: #6f4e37;
  background-color: white;
  border-width: 2px;
}
</style>
