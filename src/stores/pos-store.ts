import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref, computed } from 'vue';
import type { Product, Member, Promotion } from 'src/Models';
import { useMemberStore } from 'src/stores/member-store';
import { usePromotionStore } from 'src/stores/promotionStore';
import { useProductStore } from 'src/stores/product-store';

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
  isFree?: boolean; //  เพิ่ม
  promoId?: number; //  เพิ่ม
}

export const usePosStore = defineStore('pos', () => {
  const memberStore = useMemberStore();
  const promotionStore = usePromotionStore(); //เพิ่ม
  const productStore = useProductStore(); //เพิ่ม
  /////////////////////////////////////////////////////////////////โช
  function hasBuyItems(buyIds: (number | null)[]) {
    return buyIds
      .filter((id): id is number => id !== null)
      .every((id) =>
        productItems.value.some((it) => it.product.id === id && !it.isFree && it.amount > 0),
      );
  }
  function clearFreeItemsByPromo(promoId: number) {
    productItems.value = productItems.value.filter((it) => !(it.isFree && it.promoId === promoId));
  }
  function applyBuyXGetYPromotions() {
    const promos = promotionStore.promotions.filter(
      (p) => p.active && p.type === 'BUY_X_GET_Y',
    );

    promos.forEach((promo) => {
      // ลบของแถมเก่าก่อน
      clearFreeItemsByPromo(promo.id);

      // ซื้อไม่ครบ → ไม่แถม
      if (!hasBuyItems(promo.buyProductIds)) return;

      // เพิ่มของแถม
      promo.freeProductIds.forEach((freeId) => {
        const product = productStore.products.find((p) => p.id === freeId);
        if (!product) return;

        // ⭐ ถ้าผู้ใช้เคยลบของแถมนี้ → ไม่เพิ่ม
        const key = `${promo.id}-${freeId}`;
        if (rejectedFreeItems.value.has(key)) return;

        productItems.value.push({
          id: lastProductItemId.value++,
          product: { ...product, price: 0 },
          amount: 1,
          isFree: true,
          promoId: promo.id,
        });
      });
    });
  }

  /////////////////////////////////////////////////////////////////โช kenมาแก้อีกทีla

  const productItems = ref<ProductItem[]>([]);
  const lastProductItemId = ref(1);

  const curMember = ref<Member | null>(null);
  const memberName = ref('');
  const phoneNumber = ref('');

  const storedBill = ref<ProductItem[]>([]);
  const txtBill = ref('เรียกบิล');
  const selectedProduct = ref<Product | null>(null);
  const selectedSize = ref<'S' | 'M' | 'L' | null>(null);
  const showSizeDialog = ref(false);
  const discount = ref(0);
  const appliedPromotion = ref<Promotion | null>(null);
  const rejectedFreeItems = ref<Set<string>>(new Set());

  const totalItems = computed(() => {
    return productItems.value.reduce((acc, it) => acc + it.amount, 0);
  });

  const sumPrice = computed(() => {
    return productItems.value.reduce((acc, it) => acc + it.product.price * it.amount, 0);
  });

  function getAmount(productId: number) {
    return productItems.value.reduce(
      (acc, it) => (it.product.id === productId ? acc + it.amount : acc),
      0,
    );
  }

  function findCartItem(productId: number, sizeLabel = '') {
    return productItems.value.find(
      (it) => it.product.id === productId && (it.product.size ?? '') === sizeLabel,
    );
  }

  function addToCart(product: Product, chosenSize?: string, finalPrice?: number) {
    const sizeLabel = chosenSize ?? '';
    const found = findCartItem(product.id, sizeLabel);

    if (found) {
      found.amount++;
    } else {
      const variant: Product = {
        ...product,
        price: finalPrice ?? product.price,
        size: chosenSize ?? '',
      } as Product;

      productItems.value.push({ id: lastProductItemId.value++, product: variant, amount: 1 });
    }

    // ⭐ เพิ่ม 2 บรรทัดนี้
    rejectedFreeItems.value.clear();
    applyBuyXGetYPromotions();
  }


  function selectProduct(product: Product) {
    if (product.prices) {
      selectedProduct.value = product;
      selectedSize.value = 'S';
      showSizeDialog.value = true;
      return;
    }
    addToCart(product, undefined, product.price);
  }

  function chooseSizeAndAdd(sizeKey: 'S' | 'M' | 'L') {
    if (!selectedProduct.value) return;

    const price = selectedProduct.value.prices
      ? selectedProduct.value.prices[sizeKey]
      : selectedProduct.value.price;

    const label = sizeKey === 'S' ? 'Small' : sizeKey === 'M' ? 'Medium' : 'Large';

    addToCart(selectedProduct.value, label, price);

    showSizeDialog.value = false;
    selectedProduct.value = null;
    selectedSize.value = null;
  }


  function increase(itemId: number) {
    const it = productItems.value.find((x) => x.id === itemId);
    if (it) it.amount++;
    rejectedFreeItems.value.clear();
    applyBuyXGetYPromotions();
  }

  function decrease(itemId: number) {
    const it = productItems.value.find((x) => x.id === itemId);
    if (!it) return;
    if (it.amount > 1) it.amount--;
    else removeItem(itemId);
    rejectedFreeItems.value.clear();
    applyBuyXGetYPromotions();
  }

  function removeItem(itemId: number) {
    const item = productItems.value.find((it) => it.id === itemId);
    if (!item) return;

    // ⭐ ถ้าเป็นของแถม → จำว่าผู้ใช้ไม่เอาชิ้นนี้
    if (item.isFree && item.promoId) {
      const key = `${item.promoId}-${item.product.id}`;
      rejectedFreeItems.value.add(key);
    }

    productItems.value = productItems.value.filter((it) => it.id !== itemId);
  }

  function clearCart() {
    productItems.value = [];
  }

  function insertPhoneNumber(key: string) {
    if (key === '-' && phoneNumber.value.length > 0) {
      phoneNumber.value = phoneNumber.value.slice(0, -1);
      return;
    }
    if (key === 'x') {
      phoneNumber.value = '';
      return;
    }
    if (phoneNumber.value.length < 10 && /^\d$/.test(key)) {
      phoneNumber.value += key;
    }
  }

  function setMemberByPhone() {
    if (phoneNumber.value.length !== 10) {
      return false;
    }
    const member = memberStore.getMemberByPhone(phoneNumber.value);
    if (!member) return false;
    curMember.value = member;
    memberName.value = member.name;
    phoneNumber.value = '';
    return true;
  }

  function clearMember() {
    memberName.value = '';
    curMember.value = null;
  }

  function storeCurrentBill() {
    if (storedBill.value.length > 0) {
      return { ok: false, message: 'มีบิลพักอยู่แล้ว' };
    }
    if (productItems.value.length === 0) {
      return { ok: false, message: 'ไม่มีสินค้าให้พักบิล' };
    }
    storedBill.value = productItems.value.map((it) => ({ ...it, product: { ...it.product } }));
    productItems.value = [];
    txtBill.value = 'เรียกบิล (1)';
    return { ok: true };
  }

  function recallStoredBill() {
    if (storedBill.value.length === 0) {
      return { ok: false, message: 'ไม่มีบิลให้เรียก' };
    }
    if (productItems.value.length > 0) {
      return { ok: false, message: 'มีสินค้าค้างอยู่ในตะกร้า' };
    }
    productItems.value = storedBill.value.map((it) => ({ ...it, product: { ...it.product } }));
    storedBill.value = [];
    txtBill.value = 'เรียกบิล';
    return { ok: true };
  }

  function clearStoredBill() {
    storedBill.value = [];
    txtBill.value = 'เรียกบิล';
  }

  function getCheckoutPayload(method: 'cash' | 'qr') {
    return {
      productItems: productItems.value.map((it) => ({ ...it, product: { ...it.product } })),
      curMember: curMember.value,
      totalItems: totalItems.value,
      sumPrice: sumPrice.value,
      discount: discount.value,
      appliedPromotion: appliedPromotion.value,
      method,
    };
  }

  return {
    productItems,
    addToCart,
    selectProduct,
    chooseSizeAndAdd,
    increase,
    decrease,
    removeItem,
    clearCart,
    getAmount,
    curMember,
    memberName,
    phoneNumber,
    insertPhoneNumber,
    setMemberByPhone,
    clearMember,
    storedBill,
    storeCurrentBill,
    recallStoredBill,
    clearStoredBill,
    txtBill,
    totalItems,
    sumPrice,
    selectedProduct,
    selectedSize,
    showSizeDialog,
    discount,
    appliedPromotion,
    getCheckoutPayload,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePosStore, import.meta.hot));
}
