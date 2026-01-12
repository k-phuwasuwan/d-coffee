<template>
  <q-card flat class="product-card" role="button" tabindex="0" @click="onSelect" @keydown.enter.prevent="onSelect"
    @keydown.space.prevent="onSelect" :aria-label="`เพิ่ม ${product.name} ลงตะกร้า`">
    <div class="img-wrapper">
      <q-img :src="imgSrc" :alt="product.name" ratio="1" class="product-img" img-class="img-rounded"
        spinner-size="28" />

      <div v-if="amountInCart > 0" class="qty-badge">{{ amountInCart }}</div>
    </div>

    <q-card-section class="q-pa-sm">
      <div class="product-meta">
        <div class="product-name">{{ product.name }}</div>
        <div class="product-sub row items-center justify-between q-mt-xs">
          <div class="text-caption">ID: {{ product.id }}</div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Product } from 'src/Models';

const props = defineProps<{
  product: Product;
  amount?: number;
}>();

const emit = defineEmits<{ (e: 'select', product: Product): void }>();

const imgSrc = computed(() => {
  return props.product.image ?? '';
});

const amountInCart = computed(() => props.amount ?? 0);

function onSelect() {
  emit('select', props.product);
}
</script>

<style scoped>
.product-card {
  width: 200px;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: whitesmoke;
  box-shadow: 0 6px 18px rgba(50, 40, 30, 0.06);
  transition: transform .16s, box-shadow .16s;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 30px rgba(50, 40, 30, 0.12);
}

.img-wrapper {
  position: relative;
  border-radius: 12px 12px 0 0;
  overflow: hidden;
  background: rgb(245, 240, 233);
}

.product-img {
  transition: transform 0.28s ease;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-wrapper:hover .product-img {
  transform: scale(1.05);
}

.qty-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--q-color-primary);
  color: #fff;
  min-width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 700;
}

.product-meta {
  padding: 6px 2px;
}

.product-name {
  font-weight: 800;
  font-size: 20px;
  color: #332a20;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-sub .text-caption {
  color: #312a22;
}
</style>
