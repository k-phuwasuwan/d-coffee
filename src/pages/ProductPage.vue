<template>
  <q-page class="q-pa-md ">
    <div>ProductPage</div>
    <div class="category-bar">
      <span v-for="c in categories" :key="c" class="category-item" :class="{ active: selectedCategory === c }"
        @click="selectedCategory = c">
        {{ c }}
      </span>
    </div>
    <q-scroll-area style="height: 85vh">
      <div class="row q-col-gutter-md">
        <div class="col-3" v-for="p in filteredProduct" :key="p.name">
          <ProductphotoCard :product="p" @view="openProduct" />
        </div>
      </div>
    </q-scroll-area>
    <q-dialog v-model="showDialog">
      <q-card style="width: 350px">
        <q-img v-if="selectedProduct" :src="selectedProduct.image" ratio="1" />

        <q-card-section class="text-center">
          <div class="text-h6">
            {{ selectedProduct?.name }}
          </div>
          <div class="text-subtitle1">$ {{ selectedProduct?.price }}</div>
        </q-card-section>

        <q-card-actions align="center">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
const categories = ['All', 'coffee', 'Dessert', 'tea'];
const selectedCategory = ref('All');
const filteredProduct = computed(() => {
  if (selectedCategory.value === 'All') {
    return product.value;
  }
  return product.value.filter((p) => p.category === selectedCategory.value);
});

interface PProduct {
  name: string;
  price: number;
  image: string;
  category: 'coffee' | 'Dessert' | 'tea';
}
const showDialog = ref(false);
const selectedProduct = ref<PProduct | null>(null);

function openProduct(p: PProduct) {
  selectedProduct.value = p;
  showDialog.value = true;
}

import ProductphotoCard from 'src/components/ProductphotoCard.vue';
import { computed, ref } from 'vue';

const product = ref<PProduct[]>([
  { name: 'product1', price: 100, image: 'product1.png', category: 'coffee' },
  { name: 'product2', price: 200, image: 'product13.png', category: 'Dessert' },
  { name: 'product3', price: 205, image: 'product4.png', category: 'Dessert' },
  { name: 'product4', price: 200, image: 'product7.png', category: 'coffee' },
  { name: 'product5', price: 205, image: 'product8.png', category: 'tea' },
  { name: 'product6', price: 100, image: 'product9.png', category: 'tea' },
  { name: 'product7', price: 150, image: 'product10.png', category: 'tea' },
  { name: 'product8', price: 200, image: 'product11.png', category: 'Dessert' },
  { name: 'product9', price: 205, image: 'product12.png', category: 'Dessert' },
]);
</script>
<style scoped>
.category-bar {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 20px;
}

.category-item {
  padding: 6px 16px;
  border-radius: 999px;
  background: #f4f4f4;
  color: #333;
  cursor: pointer;
  font-size: 14px;
  transition: 0.25s;
}

.category-item.active {
  background: #f8beaf;
  color: white;
  font-weight: 500;
}
</style>
