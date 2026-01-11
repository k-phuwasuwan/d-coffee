<template>
  <q-page class="q-pa-md bg-soft-gray">
    <div>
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

      <q-scroll-area style="height: 75vh">
        <div class="row q-col-gutter-md q-row-gutter-md">
          <div class="col-3" v-for="p in filteredProduct" :key="p.name">
            <ProductphotoCard :product="p" @view="openProduct" />
          </div>
        </div>
      </q-scroll-area>
      <q-dialog v-model="showDialog">
        <q-card style="width: 300px; border-radius: 16px">
          <q-img v-if="selectedProduct" :src="selectedProduct.image" ratio="1" />

          <q-card-section class="text-center">
            <div class="text-h6">
              {{ selectedProduct?.name }}
            </div>

            <div class="text-h5 text-weight-bold q-mt-xs">
              ฿ {{ finalPrice }}
            </div>

            <div class="text-caption text-grey">
              ราคาเริ่มต้น ฿{{ selectedProduct?.price }}
            </div>

          </q-card-section>
          <q-card-section v-if="selectedProduct?.ingredients?.length">
            <div class="text-subtitle2 q-mb-sm">ส่วนผสม</div>

            <q-chip v-for="(ing, i) in selectedProduct.ingredients" :key="i" dense color="brown-2" text-color="brown-9"
              icon="list_alt" class="q-mr-xs q-mb-xs">
              {{ ing }}
            </q-chip>
          </q-card-section>

          <q-card-section v-if="selectedProduct?.sizes">
            <div>ขนาดแก้ว</div>

            <q-btn-toggle v-model="selectedSize" toggle-color="primary" spread :options="selectedProduct.sizes.map(s => ({
              label: `${s} ${sizePriceMap[s] === 0
                ? ''
                : `( ${sizePriceMap[s] > 0 ? '+' : ''}${sizePriceMap[s]} )`
                }`,
              value: s
            }))" />
          </q-card-section>

          <q-card-actions align="center">
            <q-btn flat label="ปิด" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

    </div>
  </q-page>
</template>

<script setup lang="ts">
const search = ref('')

const categories = ['All', 'Coffee', 'Beverage', 'Bakery'];
const selectedCategory = ref('All');
const selectedSize = ref<'S' | 'M' | 'L' | null>(null)

const sizePriceMap: Record<'S' | 'M' | 'L', number> = {
  S: -5,
  M: 0,
  L: 10
}

const finalPrice = computed(() => {
  if (!selectedProduct.value) return 0
  return (
    selectedProduct.value.price +
    (selectedSize.value ? sizePriceMap[selectedSize.value] : 0)
  )
})
function openProduct(p: PProduct) {
  selectedProduct.value = p
  selectedSize.value = p.sizes?.[0] ?? null
  showDialog.value = true
}

interface PProduct {
  name: string;
  price: number;
  image: string;
  category: 'Coffee' | 'Beverage' | 'Bakery';
  status: 'in' | 'out'
  sizes?: ('S' | 'M' | 'L')[]
  ingredients?: string[]
}
const filteredProduct = computed(() => {
  let list = products.value

  if (selectedCategory.value !== 'All') {
    list = list.filter(p => p.category === selectedCategory.value)
  }

  if (search.value) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  const order = {
    in: 0,
    out: 1
  }

  return [...list].sort(
    (a, b) => order[a.status] - order[b.status]
  )
})


const showDialog = ref(false);
const selectedProduct = ref<PProduct | null>(null);




import ProductphotoCard from 'src/components/ProductphotoCard.vue';
import { computed, ref } from 'vue';

const products = ref<PProduct[]>([
  { name: 'Latte', price: 40, image: '  coffee1.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม'] },
  { name: 'Americano', price: 40, image: '  coffee2.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'น้ำ'] },
  { name: 'Espresso', price: 40, image: '  coffee3.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ'] },
  { name: 'Macchiato', price: 45, image: '  coffee4.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม'] },
  { name: 'Cappuccino', price: 45, image: '  coffee5.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'ฟองนม'] },
  { name: 'Mocha', price: 45, image: '  coffee6.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต'] },
  { name: 'Flat White', price: 45, image: '  coffee7.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม'] },
  { name: 'Caramel Macchiato', price: 50, image: '  coffee8.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'คาราเมล', 'วานิลลา'] },
  { name: 'Vanilla Latte', price: 50, image: '  coffee9.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'วานิลลา'] },
  { name: 'Hazelnut Latte', price: 50, image: '  coffee10.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'เฮเซลนัท'] },
  { name: 'Iced Latte', price: 55, image: '  coffee11.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'น้ำแข็ง'] },
  { name: 'Iced Americano', price: 50, image: '  coffee12.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'น้ำ', 'น้ำแข็ง'] },
  { name: 'Iced Mocha', price: 55, image: '  coffee13.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต', 'น้ำแข็ง'] },
  { name: 'Iced Cappuccino', price: 55, image: '  coffee14.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'ฟองนม', 'น้ำแข็ง'] },
  { name: 'Caramel Frappe', price: 60, image: '  coffee15.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'คาราเมล', 'น้ำแข็ง'] },
  { name: 'Mocha Frappe', price: 60, image: '  coffee16.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'ช็อกโกแลต', 'น้ำแข็ง'] },
  { name: 'Espresso Frappe', price: 60, image: '  coffee17.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เมล็ดกาแฟ', 'นม', 'น้ำแข็ง'] },
  { name: 'Affogato', price: 65, image: '  coffee18.png', category: 'Coffee', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['เอสเพรสโซ', 'ไอศกรีมวานิลลา'] },
  { name: 'Thai Milk Tea', price: 40, image: 'beverage1.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชาไทย', 'นม'] },
  { name: 'Green Tea Latte', price: 45, image: 'beverage2.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชาเขียว', 'นม'] },
  { name: 'Cocoa', price: 50, image: 'beverage3.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['โกโก้', 'นม'] },
  { name: 'Iced Cocoa', price: 40, image: 'beverage4.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['โกโก้', 'นม', 'น้ำแข็ง'] },
  { name: 'Matcha Latte', price: 45, image: 'beverage5.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['มัทฉะ', 'นม'] },
  { name: 'Honey Lemon Tea', price: 40, image: 'beverage6.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชา', 'น้ำผึ้ง', 'เลมอน'] },
  { name: 'Peach Tea', price: 45, image: 'beverage7.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชา', 'พีช'] },
  { name: 'Earl Grey Tea', price: 45, image: 'beverage8.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชาเอิร์ลเกรย์'] },
  { name: 'Boba Milk Tea', price: 45, image: 'beverage9.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชา', 'นม', 'ไข่มุก'] },
  { name: 'Lemon Tea', price: 50, image: 'beverage10.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['ชา', 'เลมอน'] },
  { name: 'Strawberry Smoothie', price: 60, image: 'beverage11.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['สตรอว์เบอร์รี', 'นม', 'น้ำแข็ง'] },
  { name: 'Blueberry Smoothie', price: 60, image: 'beverage12.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['บลูเบอร์รี', 'นม', 'น้ำแข็ง'] },
  { name: 'Mango Smoothie', price: 60, image: 'beverage13.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['มะม่วง', 'นม', 'น้ำแข็ง'] },
  { name: 'Banana Milk', price: 45, image: 'beverage14.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['กล้วย', 'นม'] },
  { name: 'Fresh Milk', price: 35, image: 'beverage15.png', category: 'Beverage', status: 'in', sizes: ['S', 'M', 'L'], ingredients: ['นม'] },
  { name: 'Cheesecake', price: 75, image: 'bakery1.png', category: 'Bakery', status: 'in', ingredients: ['ชีส', 'นม'] },
  { name: 'Blueberry Cheesecake', price: 80, image: 'bakery2.png', category: 'Bakery', status: 'in', ingredients: ['ชีส', 'นม', 'บลูเบอร์รี'] },
  { name: 'Chocolate Cake', price: 70, image: 'bakery3.png', category: 'Bakery', status: 'in', ingredients: ['ช็อกโกแลต'] },
  { name: 'Red Velvet Cake', price: 75, image: 'bakery4.png', category: 'Bakery', status: 'in', ingredients: ['ช็อกโกแลต', 'นม'] },
  { name: 'Carrot Cake', price: 70, image: 'bakery5.png', category: 'Bakery', status: 'in', ingredients: ['แครอท', 'นม'] },
  { name: 'Tiramisu', price: 80, image: 'bakery6.png', category: 'Bakery', status: 'in', ingredients: ['กาแฟ', 'ชีส', 'นม'] },
  { name: 'Brownie', price: 55, image: 'bakery7.png', category: 'Bakery', status: 'in', ingredients: ['ช็อกโกแลต'] },
  { name: 'Croissant', price: 45, image: 'bakery8.png', category: 'Bakery', status: 'in', ingredients: ['แป้ง', 'เนย', 'นม'] },
  { name: 'Butter Cake', price: 50, image: 'bakery9.png', category: 'Bakery', status: 'in', ingredients: ['เนย', 'นม'] },
  { name: 'Banana Cake', price: 45, image: 'bakery10.png', category: 'Bakery', status: 'in', ingredients: ['กล้วย', 'นม'] },
  { name: 'Lemon Tart', price: 65, image: 'bakery11.png', category: 'Bakery', status: 'in', ingredients: ['เลมอน'] },
  { name: 'Apple Pie', price: 70, image: 'bakery12.png', category: 'Bakery', status: 'in', ingredients: ['แอปเปิล'] },
  { name: 'Chocolate Muffin', price: 45, image: 'bakery13.png', category: 'Bakery', status: 'in', ingredients: ['ช็อกโกแลต'] },
  { name: 'Vanilla Cupcake', price: 40, image: 'bakery14.png', category: 'Bakery', status: 'in', ingredients: ['วานิลลา', 'นม'] },
  { name: 'Cookies', price: 35, image: 'bakery15.png', category: 'Bakery', status: 'in', ingredients: ['แป้ง', 'นม'] },
  { name: 'Almond Cookies', price: 40, image: 'bakery16.png', category: 'Bakery', status: 'in', ingredients: ['อัลมอนด์', 'นม'] },
  { name: 'Macaron', price: 30, image: 'bakery17.png', category: 'Bakery', status: 'in', ingredients: ['อัลมอนด์', 'นม'] },
  { name: 'Cinnamon Roll', price: 55, image: 'bakery18.png', category: 'Bakery', status: 'in', ingredients: ['อบเชย', 'นม'] },
  { name: 'Donut', price: 30, image: 'bakery19.png', category: 'Bakery', status: 'in', ingredients: ['แป้ง', 'นม'] },
]);
</script>
<style scoped>
.category-bar {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;

}

.category-item {
  padding: 6px 16px;
  border-radius: 999px;
  color: #333;
  cursor: pointer;
  font-size: 14px;
  transition: 0.25s;
  background: white;
}

.category-item.active {
  background: #f8beaf;
  color: white;
  font-weight: 500;
}

.search-bar {
  max-width: 800px;
  margin: 0 auto 10px;
  background: white;
}

.bg-soft-gray {
  background-color: #f5f5f5;
}

.page-root {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
