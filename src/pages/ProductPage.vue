<template>
  <q-page class="q-pa-md ">
    <q-input v-model="search" outlined dense placeholder="ค้นหาสินค้า..." class="search-bar">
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
const search = ref('')

const categories = ['All', 'coffee', 'Dessert', 'tea'];
const selectedCategory = ref('All');
const filteredProduct = computed(() => {
  let list = product.value

  if (selectedCategory.value !== 'All') {
    list = list.filter(p => p.category === selectedCategory.value)
  }

  if (search.value) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  const order = {
    new: 0,
    '': 1,
    out: 2
  }

  return [...list].sort(
    (a, b) => order[a.status] - order[b.status]
  )
})


interface PProduct {
  name: string;
  price: number;
  image: string;
  category: 'coffee' | 'Dessert' | 'tea';
  status: 'new' | 'out' | ''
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
  { name: 'product1', price: 100, image: 'product1.png', category: 'coffee', status: 'new' },
  { name: 'product2', price: 200, image: 'product13.png', category: 'Dessert', status: '' },
  { name: 'product3', price: 205, image: 'product4.png', category: 'Dessert', status: 'out' },
  { name: 'product4', price: 200, image: 'product7.png', category: 'coffee', status: 'new' },
  { name: 'product5', price: 205, image: 'product8.png', category: 'tea', status: '' },
  { name: 'product6', price: 100, image: 'product9.png', category: 'tea', status: '' },
  { name: 'product7', price: 150, image: 'product10.png', category: 'tea', status: '' },
  { name: 'product8', price: 200, image: 'product11.png', category: 'Dessert', status: 'new' },
  { name: 'product9', price: 205, image: 'product12.png', category: 'Dessert', status: 'out' },
  { name: 'product10', price: 150, image: 'bakery4.png', category: 'Dessert', status: 'new' },
  { name: 'product11', price: 200, image: 'bakery15.png', category: 'Dessert', status: 'new' },
  { name: 'product12', price: 205, image: 'coffee6.png', category: 'coffee', status: 'out' },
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

.search-bar {
  max-width: 800px;
  margin: 0 auto 20px;
}
</style>
