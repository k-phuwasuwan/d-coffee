<template>
  <q-card class="pd product-card">
    <div class="product-card-inner">

      <div class="image-wrap color">
        <q-img :src="product.image" ratio="1" class="product-img" style="max-height: 300px" />

        <q-badge class="status-badge" :color="product.status === 'in' ? 'green' : 'red'">
          {{ product.status === 'in' ? 'IN STOCK' : 'OUT OF STOCK' }}
        </q-badge>

        <q-icon name="visibility" class="eye-icon" size="20px" @click.stop="emit('view', product)" />
      </div>

      <q-card-section class="text-center">
        <div class="text-weight-bold">{{ product.name }}</div>
        <div class="text-grey-8">฿ {{ product.price }}</div>
      </q-card-section>

    </div>
  </q-card>
</template>

<script setup lang="ts">
import type { Product } from 'src/Models'

type ProductWithStatus = Product & {
  status: 'in' | 'out'
}

defineProps<{
  product: ProductWithStatus
}>()

const emit = defineEmits<{
  (e: 'view', product: Product): void
}>()
</script>

<style scoped>
.pd {
  padding: 10px;
  max-width: 370px;
  font-weight: 600;
}

.product-card {
  width: 100%;
  height: 100%;
  border-radius: 16px;
  background: transparent;
  overflow: visible;
  box-shadow: 0 6px 18px rgba(50, 40, 30, 0.06);
  transition: transform .18s ease, box-shadow .18s ease;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow:
    0 12px 30px rgba(50, 40, 30, 0.12),
    0 20px 40px rgba(50, 40, 30, 0.18);
}

.product-card-inner {
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: whitesmoke;
  position: relative;
}

.product-card-inner::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.05);
  pointer-events: none;
}

.image-wrap {
  position: relative;
  overflow: hidden;
}

.color {
  background: #fffaf5;
}

.product-img {
  transition: .25s ease;
}

.product-card:hover .product-img {
  filter: brightness(0.75);
}

.eye-icon {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 50%;
  padding: 6px;
  color: white;

  opacity: 0;
  transform: scale(0.8);
  transition: .25s ease;
}

.product-card:hover .eye-icon {
  opacity: 1;
  transform: scale(1);
}

.status-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 12px;
  color: white;
  font-weight: bold;
  z-index: 2;
}

.product-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: #ffffff;
  border-radius: 20px;
  z-index: 0;
}
</style>
