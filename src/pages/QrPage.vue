<template>
  <q-page padding>
    {{ items }} <br>
    {{ member ?? "Not a member" }} <br>
    {{ totalItems }} <br>
    {{ sumPrice }} <br>
    {{ method }} <br>
    <q-btn style="width: 100%; height: 100px; font-size: 35px;" color="white" text-color="black" label="Return to Pos"
      @click="router.push('/pos_page')" />
  </q-page>
</template>

<script setup lang="ts">
import { useCheckoutStore } from 'src/stores/checkout-store';
import { useRouter } from 'vue-router';

const checkoutStore = useCheckoutStore();
const router = useRouter();
const items = checkoutStore.productItems;
const member = checkoutStore.curMember;
const totalItems = checkoutStore.totalItems;
const sumPrice = checkoutStore.sumPrice;
const method = checkoutStore.method;
</script>
