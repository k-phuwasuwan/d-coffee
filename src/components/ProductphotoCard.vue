<template>
  <q-card flat class="pd product-card">
    <div class="color image-wrap">
      <q-img :src="product.image" ratio="1" class="product-img" style="max-height: 300px" />

      <q-badge class="status-badge" :color="product.status === 'in' ? 'green' : 'red'">
        {{ product.status === 'in' ? 'IN STOCK' : 'OUT OF STOCK' }}
      </q-badge>


      <q-icon name="visibility" class="eye-icon" size="20px" @click.stop="emit('view', product)" />
    </div>

    <q-card-section class="text-center">
      <div>{{ product.name }}</div>
      <div>฿ {{ product.price }}</div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
interface PProduct {
  status: string;
  name: string;
  price: number;
  image: string;
}

defineProps<{
  product: PProduct;
}>();
const emit = defineEmits(['view']);
</script>

<style scoped>
.pd {
  padding: 10px;
  max-width: 370px;
  cursor: pointer;
  transition: 0.25s ease;
  font-weight: 1000;
}

.product-card:hover {
  transform: translateY(-8px);
}

.image-wrap {
  position: relative;
  overflow: hidden;
}

.color {
  background: #f8beaf;
}

.product-img {
  transition: 0.25s;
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
  transition: 0.25s;
}

.product-card:hover .eye-icon {
  opacity: 1;
  transform: scale(1);
}

.status-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  z-index: 2;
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
</style>
