import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref, computed } from 'vue';
import type { Product } from 'src/Models';

interface ProductItem {
  id: number;
  product: Product;
  amount: number;
}

export const useProductStore = defineStore('product', () => {
  const products = ref<Product[]>([
    {
      id: 1,
      name: 'Latte',
      price: 40,
      image: 'coffee1.png',
      category: 'Coffee',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['เมล็ดกาแฟ', 'นม'],
    },
    {
      id: 2,
      name: 'Americano',
      price: 40,
      image: 'coffee2.png',
      category: 'Coffee',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['เมล็ดกาแฟ', 'น้ำ'],
    },
    {
      id: 3,
      name: 'Espresso',
      price: 40,
      image: 'coffee3.png',
      category: 'Coffee',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['เมล็ดกาแฟ'],
    },
    {
      id: 4,
      name: 'Macchiato',
      price: 45,
      image: 'coffee4.png',
      category: 'Coffee',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['เมล็ดกาแฟ', 'นม'],
    },
    {
      id: 5,
      name: 'Cappuccino',
      price: 45,
      image: 'coffee5.png',
      category: 'Coffee',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'ฟองนม'],
    },
    {
      id: 6,
      name: 'Mocha',
      price: 45,
      image: 'coffee6.png',
      category: 'Coffee',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต'],
    },
    {
      id: 7,
      name: 'Flat White',
      price: 45,
      image: 'coffee7.png',
      category: 'Coffee',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['เมล็ดกาแฟ', 'นม'],
    },
    {
      id: 8,
      name: 'Caramel Macchiato',
      price: 50,
      image: 'coffee8.png',
      category: 'Coffee',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'คาราเมล', 'วานิลลา'],
    },
    {
      id: 9,
      name: 'Vanilla Latte',
      price: 50,
      image: 'coffee9.png',
      category: 'Coffee',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'วานิลลา'],
    },
    {
      id: 10,
      name: 'Hazelnut Latte',
      price: 50,
      image: 'coffee10.png',
      category: 'Coffee',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'เฮเซลนัท'],
    },
    {
      id: 11,
      name: 'Iced Latte',
      price: 55,
      image: 'coffee11.png',
      category: 'Coffee',
      prices: { S: 55, M: 65, L: 75 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 12,
      name: 'Iced Americano',
      price: 50,
      image: 'coffee12.png',
      category: 'Coffee',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['เมล็ดกาแฟ', 'น้ำ', 'น้ำแข็ง'],
    },
    {
      id: 13,
      name: 'Iced Mocha',
      price: 55,
      image: 'coffee13.png',
      category: 'Coffee',
      prices: { S: 55, M: 65, L: 75 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต', 'น้ำแข็ง'],
    },
    {
      id: 14,
      name: 'Iced Cappuccino',
      price: 55,
      image: 'coffee14.png',
      category: 'Coffee',
      prices: { S: 55, M: 65, L: 75 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'ฟองนม', 'น้ำแข็ง'],
    },
    {
      id: 15,
      name: 'Caramel Frappe',
      price: 60,
      image: 'coffee15.png',
      category: 'Coffee',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'คาราเมล', 'น้ำแข็ง'],
    },
    {
      id: 16,
      name: 'Mocha Frappe',
      price: 60,
      image: 'coffee16.png',
      category: 'Coffee',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต', 'น้ำแข็ง'],
    },
    {
      id: 17,
      name: 'Espresso Frappe',
      price: 60,
      image: 'coffee17.png',
      category: 'Coffee',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['เมล็ดกาแฟ', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 18,
      name: 'Affogato',
      price: 65,
      image: 'coffee18.png',
      category: 'Coffee',
      prices: { S: 65, M: 75, L: 85 },
      ingredients: ['เอสเพรสโซ', 'ไอศกรีมวานิลลา'],
    },
    {
      id: 19,
      name: 'Thai Milk Tea',
      price: 40,
      image: 'beverage1.png',
      category: 'Beverage',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['ชาไทย', 'นม'],
    },
    {
      id: 20,
      name: 'Green Tea Latte',
      price: 45,
      image: 'beverage2.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['ชาเขียว', 'นม'],
    },
    {
      id: 21,
      name: 'Cocoa',
      price: 50,
      image: 'beverage3.png',
      category: 'Beverage',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['ผงโกโก้', 'นม'],
    },
    {
      id: 22,
      name: 'Iced Cocoa',
      price: 40,
      image: 'beverage4.png',
      category: 'Beverage',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['ผงโกโก้', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 23,
      name: 'Matcha Latte',
      price: 45,
      image: 'beverage5.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['ผงมัทฉะ', 'นม'],
    },
    {
      id: 24,
      name: 'Honey Lemon Tea',
      price: 40,
      image: 'beverage6.png',
      category: 'Beverage',
      prices: { S: 40, M: 50, L: 60 },
      ingredients: ['ชา', 'น้ำผึ้ง', 'เลมอน'],
    },
    {
      id: 25,
      name: 'Peach Tea',
      price: 45,
      image: 'beverage7.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['ชา', 'พีช'],
    },
    {
      id: 26,
      name: 'Earl Grey Tea',
      price: 45,
      image: 'beverage8.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['ชาเอิร์ลเกรย์'],
    },
    {
      id: 27,
      name: 'Boba Milk Tea',
      price: 45,
      image: 'beverage9.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['ชา', 'นม', 'ไข่มุก'],
    },
    {
      id: 28,
      name: 'Lemon Tea',
      price: 50,
      image: 'beverage10.png',
      category: 'Beverage',
      prices: { S: 50, M: 60, L: 70 },
      ingredients: ['ชา', 'เลมอน'],
    },
    {
      id: 29,
      name: 'Strawberry Smoothie',
      price: 60,
      image: 'beverage11.png',
      category: 'Beverage',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['สตรอว์เบอร์รี', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 30,
      name: 'Blueberry Smoothie',
      price: 60,
      image: 'beverage12.png',
      category: 'Beverage',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['บลูเบอร์รี', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 31,
      name: 'Mango Smoothie',
      price: 60,
      image: 'beverage13.png',
      category: 'Beverage',
      prices: { S: 60, M: 70, L: 80 },
      ingredients: ['มะม่วง', 'นม', 'น้ำแข็ง'],
    },
    {
      id: 32,
      name: 'Banana Milk',
      price: 45,
      image: 'beverage14.png',
      category: 'Beverage',
      prices: { S: 45, M: 55, L: 65 },
      ingredients: ['กล้วย', 'นม'],
    },
    {
      id: 33,
      name: 'Fresh Milk',
      price: 35,
      image: 'beverage15.png',
      category: 'Beverage',
      prices: { S: 35, M: 45, L: 55 },
      ingredients: ['นม'],
    },
    {
      id: 34,
      name: 'Cheesecake',
      price: 75,
      image: 'bakery1.png',
      category: 'Bakery',
      ingredients: ['ชีส', 'นม'],
    },
    {
      id: 35,
      name: 'Blueberry Cheesecake',
      price: 80,
      image: 'bakery2.png',
      category: 'Bakery',
      ingredients: ['ชีส', 'นม', 'บลูเบอร์รี'],
    },
    {
      id: 36,
      name: 'Chocolate Cake',
      price: 70,
      image: 'bakery3.png',
      category: 'Bakery',
      ingredients: ['ช็อกโกแลต'],
    },
    {
      id: 37,
      name: 'Red Velvet Cake',
      price: 75,
      image: 'bakery4.png',
      category: 'Bakery',
      ingredients: ['ช็อกโกแลต', 'นม'],
    },
    {
      id: 38,
      name: 'Carrot Cake',
      price: 70,
      image: 'bakery5.png',
      category: 'Bakery',
      ingredients: ['แครอท', 'นม'],
    },
    {
      id: 39,
      name: 'Tiramisu',
      price: 80,
      image: 'bakery6.png',
      category: 'Bakery',
      ingredients: ['กาแฟ', 'ชีส', 'นม'],
    },
    {
      id: 40,
      name: 'Brownie',
      price: 55,
      image: 'bakery7.png',
      category: 'Bakery',
      ingredients: ['ช็อกโกแลต'],
    },
    {
      id: 41,
      name: 'Croissant',
      price: 45,
      image: 'bakery8.png',
      category: 'Bakery',
      ingredients: ['แป้ง', 'เนย', 'นม'],
    },
    {
      id: 42,
      name: 'Butter Cake',
      price: 50,
      image: 'bakery9.png',
      category: 'Bakery',
      ingredients: ['เนย', 'นม'],
    },
    {
      id: 43,
      name: 'Banana Cake',
      price: 45,
      image: 'bakery10.png',
      category: 'Bakery',
      ingredients: ['กล้วย', 'นม'],
    },
    {
      id: 44,
      name: 'Lemon Tart',
      price: 65,
      image: 'bakery11.png',
      category: 'Bakery',
      ingredients: ['เลมอน'],
    },
    {
      id: 45,
      name: 'Apple Pie',
      price: 70,
      image: 'bakery12.png',
      category: 'Bakery',
      ingredients: ['แอปเปิล'],
    },
    {
      id: 46,
      name: 'Chocolate Muffin',
      price: 45,
      image: 'bakery13.png',
      category: 'Bakery',
      ingredients: ['ช็อกโกแลต'],
    },
    {
      id: 47,
      name: 'Vanilla Cupcake',
      price: 40,
      image: 'bakery14.png',
      category: 'Bakery',
      ingredients: ['วานิลลา', 'นม'],
    },
    {
      id: 48,
      name: 'Cookies',
      price: 35,
      image: 'bakery15.png',
      category: 'Bakery',
      ingredients: ['แป้ง', 'นม'],
    },
    {
      id: 49,
      name: 'Almond Cookies',
      price: 40,
      image: 'bakery16.png',
      category: 'Bakery',
      ingredients: ['อัลมอนด์', 'นม'],
    },
    {
      id: 50,
      name: 'Macaron',
      price: 30,
      image: 'bakery17.png',
      category: 'Bakery',
      ingredients: ['อัลมอนด์', 'นม'],
    },
    {
      id: 51,
      name: 'Cinnamon Roll',
      price: 55,
      image: 'bakery18.png',
      category: 'Bakery',
      ingredients: ['อบเชย', 'นม'],
    },
    {
      id: 52,
      name: 'Donut',
      price: 30,
      image: 'bakery19.png',
      category: 'Bakery',
      ingredients: ['แป้ง', 'นม'],
    },
  ]);

  const productItems = ref<ProductItem[]>([]);
  let lastProductItemId = 1;
  const selectedProduct = ref<Product | null>(null);
  const selectedSize = ref<'S' | 'M' | 'L' | null>(null);
  const showSizeDialog = ref(false);

  function getAmount(productId: number) {
    return productItems.value.reduce(
      (acc, it) => (it.product.id === productId ? acc + it.amount : acc),
      0,
    );
  }

  function addToCart(product: Product, chosenSize?: string, finalPrice?: number) {
    const found = productItems.value.find(
      (it) => it.product.id === product.id && (it.product.size ?? '') === (chosenSize ?? ''),
    );

    if (found) {
      found.amount++;
    } else {
      const variant: Product = {
        ...product,
        price: finalPrice ?? product.price,
        size: chosenSize ?? undefined,
      };
      productItems.value.push({ id: lastProductItemId++, product: variant, amount: 1 });
    }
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

  function selectProduct(product: Product) {
    if (product.prices) {
      selectedProduct.value = product;
      selectedSize.value = 'S';
      showSizeDialog.value = true;
      return;
    }
    addToCart(product, undefined, product.price);
  }

  function increase(itemId: number) {
    const it = productItems.value.find((x) => x.id === itemId);
    if (it) it.amount++;
  }

  function decrease(itemId: number) {
    const it = productItems.value.find((x) => x.id === itemId);
    if (!it) return;
    if (it.amount > 1) it.amount--;
    else removeItem(itemId);
  }

  function removeItem(itemId: number) {
    productItems.value = productItems.value.filter((it) => it.id !== itemId);
  }

  function clearCart() {
    productItems.value = [];
  }

  const sumPrice = computed(() => {
    return productItems.value.reduce((acc, it) => acc + it.product.price * it.amount, 0);
  });

  const totalItems = computed(() => {
    return productItems.value.reduce((acc, it) => acc + it.amount, 0);
  });

  function getProductById(id: number) {
    return products.value.find((p) => p.id === id);
  }

  function openProductDialog(product: Product) {
    selectedProduct.value = product;
    selectedSize.value = product.prices ? 'S' : null;
    showSizeDialog.value = true;
  }

  const sizeOptions = computed(() => {
    if (!selectedProduct.value?.prices) return [];
    const keys: Array<'S' | 'M' | 'L'> = ['S', 'M', 'L'];
    return keys.map((k) => {
      const v = selectedProduct.value!.prices![k];
      return {
        label: `${k}  ${v}`,
        value: k,
      };
    });
  });

  return {
    products,
    productItems,
    selectedProduct,
    selectedSize,
    showSizeDialog,
    getAmount,
    addToCart,
    chooseSizeAndAdd,
    selectProduct,
    increase,
    decrease,
    removeItem,
    clearCart,
    sumPrice,
    totalItems,
    getProductById,
    openProductDialog,
    sizeOptions,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useProductStore, import.meta.hot));
}
