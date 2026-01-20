import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Member, Product } from 'src/Models';
import type { Promotion } from 'src/Models';

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
  isFree?: boolean;   // ⭐ kenเพิ่ม
  promoId?: number;   // ⭐ kenเพิ่ม
}


export const useCheckoutStore = defineStore('checkout', () => {
  const productItems = ref<ProductItem[]>([]);
  const curMember = ref<Member | null>(null);
  const totalItems = ref(0);
  const sumPrice = ref(0);
  const method = ref<'cash' | 'qr' | null>(null);
  //cho/////////////////////////////////////////////////////////////////////
  const discount = ref(0);
  const appliedPromotion = ref<Promotion | null>(null);
  //cho/////////////////////////////////////////////////////////////////////

  function setCheckoutData(payload: {
    productItems: ProductItem[];
    curMember: Member | null;
    totalItems: number;
    sumPrice: number;
    //cho/////////////////////////////////////////////////////////////////////
    discount: number;
    appliedPromotion?: Promotion | null;
    //cho/////////////////////////////////////////////////////////////////////
    method: 'cash' | 'qr';
  }) {
    productItems.value = payload.productItems;
    curMember.value = payload.curMember;
    totalItems.value = payload.totalItems;
    sumPrice.value = payload.sumPrice;
    method.value = payload.method;
  }

  function clearCheckout() {
    productItems.value = [];
    curMember.value = null;
    totalItems.value = 0;
    sumPrice.value = 0;
    //cho/////////
    discount.value = 0;
    appliedPromotion.value = null;
    //cho/////////
    method.value = null;
  }

  return {
    productItems,
    curMember,
    totalItems,
    sumPrice,
    method,
    //cho/////////
    discount,
    appliedPromotion,
    //cho/////////

    setCheckoutData,
    clearCheckout,
  };
});
