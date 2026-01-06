<template>
  <q-card flat class="pd product-card">
    <div class="color image-wrap">
      <q-img :src="product.image" ratio="1" class="product-img" style="max-height: 300px" />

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
</style>
