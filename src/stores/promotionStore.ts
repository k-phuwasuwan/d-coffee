import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Promotion } from 'src/Models';

export const usePromotionStore = defineStore('promotion', () => {
  const promotions = ref<Promotion[]>([
    {
      id: 1,
      name: 'ลด 10% ทั้งร้าน',
      type: 'PERCENT_DISCOUNT',
      percent: 10,
      startAt: '2026-01-01',
      endAt: '2026-01-31',
      active: true,
      buyProductIds: [],
      freeProductIds: [],
    },
    {
      id: 2,
      name: 'ลด 5% ทั้งร้าน',
      type: 'PERCENT_DISCOUNT',
      percent: 5,
      startAt: '2026-01-01',
      endAt: '2026-01-31',
      active: true,
      buyProductIds: [],
      freeProductIds: [],
    },
    {
      id: 3,
      name: 'ซื้อ Latte รับฟรี Cheesecake',
      type: 'BUY_X_GET_Y',
      percent: 0,
      buyProductIds: [1],
      freeProductIds: [34],
      startAt: '2026-01-10',
      endAt: '2026-01-20',
      active: false,
    },
    {
      id: 4,
      name: 'ซื้อ Chocolate Cake คู่กับ Brownie รับฟรี Donut',
      type: 'BUY_X_GET_Y',
      percent: 0,
      buyProductIds: [36, 40],
      freeProductIds: [52],
      startAt: '2026-01-10',
      endAt: '2026-01-20',
      active: false,
    },
  ]);

  function addPromotion(promo: Promotion) {
    promotions.value.push(promo);
  }

  function updatePromotion(promo: Promotion) {
    const index = promotions.value.findIndex((p) => p.id === promo.id);
    if (index !== -1) {
      promotions.value[index] = promo;
    }
  }

  function removePromotion(id: number) {
    promotions.value = promotions.value.filter((p) => p.id !== id);
  }

  function togglePromotion(id: number) {
    const p = promotions.value.find((p) => p.id === id);
    if (p) p.active = !p.active;
  }

  return {
    promotions,
    addPromotion,
    updatePromotion,
    removePromotion,
    togglePromotion,
  };
});
