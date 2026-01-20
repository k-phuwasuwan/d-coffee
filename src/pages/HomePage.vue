<template>
  <q-page class="hero-page">
    <q-card class="hero-card flat">
      <div class="row full-height">

        <div class="col-12 col-md-7 col-lg-6 hero-left column justify-center q-pt-xl ">

          <div class="q-mb-xl q-pl-sm">
            <div class="row items-center q-mb-xs">
              <q-icon name="local_cafe" size="28px" color="brown-8" class="q-mr-sm" />
              <div class="text-overline text-brown-8 text-weight-bold" style="font-size: 1rem; letter-spacing: 2px;">
                D-COFFEE
              </div>
            </div>
            <h1 class="text-h3 text-brown-9 text-weight-bolder q-my-none" style="line-height: 1.2;">
              สวัสดี! <span class="text-orange-9">มาดูยอดขายกัน!</span>
            </h1>
            <div class="text-subtitle1 text-grey-7 q-mt-sm">สรุปภาพรวมรายได้และสินค้าขายดีประจำวัน</div>
          </div>

          <div class="row q-col-gutter-md q-mb-xl">
            <div class="col-12 col-sm-6">
              <q-card
                class="summary-card bg-gradient-green text-white relative-position overflow-hidden border-radius-lg">
                <q-card-section class="column justify-between full-height" style="z-index: 2;">
                  <div>
                    <div class="text-subtitle2 opacity-80">ยอดขายรวมวันนี้</div>
                    <div class="text-h4 text-bold q-mt-xs">{{ formatCurrency(totalRevenue) }}</div>
                  </div>
                  <div class="row absolute-bottom-left q-mt-md">
                    <q-badge color="white" text-color="green-9" class="q-py-xs q-px-sm">
                      <q-icon name="trending_up" size="14px" class="q-mr-xs" /> + รายรับ
                    </q-badge>
                  </div>
                </q-card-section>
                <div class="decoration-circle"></div>
                <q-icon name="paid" size="100px" class="absolute-right q-mr-n-md q-mb-n-md self-end opacity-20"
                  style="bottom: -20px; right: -20px;" />
              </q-card>
            </div>

            <div class="col-12 col-sm-6">
              <q-card
                class="summary-card bg-gradient-blue text-white relative-position overflow-hidden border-radius-lg">
                <q-card-section class="column justify-between full-height" style="z-index: 2;">
                  <div>
                    <div class="text-subtitle2 opacity-80">บิลทั้งหมด</div>
                    <div class="text-h4 text-bold q-mt-xs">{{ totalBills }} <span
                        class="text-h6 font-weight-regular">ใบ</span></div>
                  </div>
                  <div class="row absolute-bottom-left q-mt-md">
                    <q-badge color="white" text-color="blue-9" class="q-py-xs q-px-sm">
                      <q-icon name="receipt" size="14px" class="q-mr-xs" /> Active
                    </q-badge>
                  </div>
                </q-card-section>
                <div class="decoration-circle"></div>
                <q-icon name="receipt_long" size="100px" class="absolute-right q-mr-n-md q-mb-n-md self-end opacity-20"
                  style="bottom: -20px; right: -20px;" />
              </q-card>
            </div>
          </div>

          <div class="q-mb-md flex items-center justify-between">
            <div class="text-h5 text-bold text-brown-9 flex items-center">
              <q-icon name="emoji_events" color="orange-8" class="q-mr-sm" />
              Top 3 สินค้าขายดี
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div v-for="(item, index) in bestSellingProducts" :key="item.id" class="col-4">

              <q-card class="best-seller-card column full-height bg-#7b5e57">
                <div class="relative-position img-container">
                  <q-img :src="item.image" placeholder-src="/no-image.png" :ratio="1" fit="cover"
                    class="rounded-borders-top transition-img" style="min-height: 170px">
                    <template v-slot:error>
                      <div class="absolute-full flex flex-center bg-grey-2 text-grey-5">
                        <q-icon name="coffee" size="30px" />
                      </div>
                    </template>
                  </q-img>

                  <div class="absolute-top-left q-ma-sm">
                    <q-badge
                      :class="['rank-badge shadow-3 q-py-xs q-px-sm text-bold', index === 0 ? 'rank-1-badge' : '']"
                      :color="getRankColor(index)" text-color="white"
                      style="border-radius: 8px; font-size: 12px; backdrop-filter: blur(4px);">
                      <q-icon v-if="index === 1" name="crown" class="q-mr-xs" />
                      #{{ item.rank }}
                    </q-badge>
                  </div>
                </div>

                <q-card-section class="q-pa-sm text-center col flex column justify-between bg-brown-9">
                  <div>
                    <div class="text-weight-bold text-white ellipsis-2-lines"
                      style="font-size: 0.95rem; min-height: 25px; line-height: 1.2;">
                      {{ item.name }}
                    </div>
                  </div>
                  <div class="q-mt-sm">
                    <q-chip dense outline color="white" size="sm" icon="shopping_bag">
                      {{ item.totalQty }} ชิ้น
                    </q-chip>
                  </div>
                </q-card-section>
              </q-card>

            </div>
          </div>

        </div>

        <div class="col-12 col-md-5 col-lg-6 hero-right gt-sm">
          <div class="hero-image-wrapper">
            <div class="hero-image"></div>
            <div class="hero-overlay"></div>
          </div>
        </div>
      </div>

    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRecieptStore } from 'src/stores/recieptStore';
import { useProductStore } from 'src/stores/product-store';
import type { RecieptItem } from 'src/Models';
import { date } from 'quasar';

const recieptStore = useRecieptStore();
const productStore = useProductStore();

function parseThaiDate(dateStr: string): Date | null {
  if (!dateStr) return null;

  try {
    const [dPart, tPart] = dateStr.split(' ');

    if (!dPart) return null;
    const parts = dPart.split('/');
    if (parts.length < 3) return null;
    const day = parseInt(parts[0]!, 10);
    const month = parseInt(parts[1]!, 10) - 1;
    let year = parseInt(parts[2]!, 10);
    if (year > 2400) {
      year -= 543;
    }
    let hour = 0, min = 0, sec = 0;
    if (tPart) {
      const tParts = tPart.split(':');
      if (tParts.length >= 2) {
        hour = parseInt(tParts[0]!, 10);
        min = parseInt(tParts[1]!, 10);
        if (tParts[2]) {
          sec = parseInt(tParts[2], 10);
        }
      }
    }

    return new Date(year, month, day, hour, min, sec);
  } catch (e) {
    console.error("Error parsing date:", dateStr, e);
    return null;
  }
}


const totalRevenue = computed(() => {
  const today = new Date();
  return recieptStore.reciepts.reduce((sum, bill) => {
    const billDate = parseThaiDate(bill.date);
    if (billDate && date.isSameDate(billDate, today, 'day')) {
      return sum + bill.totalAmount;
    }
    return sum;
  }, 0);
});

const totalBills = computed(() => {
  const today = new Date();
  return recieptStore.reciepts.filter(bill => {
    const billDate = parseThaiDate(bill.date);
    return billDate && date.isSameDate(billDate, today, 'day');
  }).length;
});

const bestSellingProducts = computed(() => {
  const productMap: Record<string, {
    id: number;
    name: string;
    image: string;
    totalQty: number;
    totalSales: number
  }> = {};
  const today = new Date();
  recieptStore.reciepts.forEach(bill => {
    const billDate = parseThaiDate(bill.date);
    if (!billDate || !date.isSameDate(billDate, today, 'day')) {
      return;
    }

    bill.items.forEach((item: RecieptItem) => {
      const key = item.id.toString();
      const productMaster = productStore.getProductById(item.id);
      const fallbackImage = '/no-image.png';
      let currentImage = fallbackImage;
      if (productMaster?.image) {
        currentImage = productMaster.image;
      } else if (item.image) {
        currentImage = item.image.startsWith('http') || item.image.startsWith('/')
          ? item.image
          : `/${item.image}`;
      }

      if (!productMap[key]) {
        productMap[key] = {
          id: item.id,
          name: item.name,
          image: currentImage,
          totalQty: 0,
          totalSales: 0
        };
      }
      productMap[key].totalQty += item.amount;
      productMap[key].totalSales += item.totalPrice;
    });
  });

  return Object.values(productMap)
    .sort((a, b) => b.totalQty - a.totalQty)
    .slice(0, 3)
    .map((item, index) => ({
      ...item,
      rank: index + 1
    }
    ));


})

function formatCurrency(n: number) {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  });
}

function getRankColor(index: number) {
  if (index === 0) return 'orange-5'; // ทอง
  if (index === 1) return 'grey-5';   // เงิน
  if (index === 2) return 'brown-5';  // ทองแดง
  return 'grey-5';
}
</script>

<style scoped>
.hero-page {
  min-height: calc(100vh - 64px);
  display: flex;
  padding: 24px;
  background-color: #e2cfac;

}

.hero-card {
  flex: 1;
  width: 100%;
  border-radius: 32px;
  overflow: hidden;
  background: white;
  display: flex;
  flex-direction: column;
}

.hero-left {
  padding: 40px 60px;
  background: linear-gradient(135deg, #ffffff 0%, #fffaf0 100%);
  z-index: 2;
}

.text-h3 {
  letter-spacing: -1px;
}

.summary-card {
  height: 130px;
  border: none;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.12);
}

.bg-gradient-green {
  background: linear-gradient(135deg, #2e7d32 0%, #43a047 100%);
}

.bg-gradient-blue {
  background: linear-gradient(135deg, #1565c0 0%, #1976d2 100%);
}

.border-radius-lg {
  border-radius: 20px;
}

.decoration-circle {
  position: absolute;
  top: -20px;
  right: -20px;
  width: 120px;
  height: 120px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.best-seller-card {
  border-radius: 16px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  transition: all 0.3s ease;
  overflow: hidden;
}

.best-seller-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(139, 69, 19, 0.15);
  border-color: rgba(139, 69, 19, 0.2);
}

.img-container {
  overflow: hidden;
}

.transition-img {
  transition: transform 0.5s ease;
}

.best-seller-card:hover .transition-img {
  transform: scale(1.08);
}

.rank-badge {
  z-index: 5;
}

.rank-1-badge {
  background: linear-gradient(45deg, #ffca28, #ff6f00) !important;
  box-shadow: 0 4px 10px rgba(255, 111, 0, 0.4) !important;
}

.hero-right {
  position: relative;
  min-height: 500px;
  padding: 0;
  background-color: #f3e7d7;
}

.hero-image-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.hero-image {
  width: 100%;
  height: 100%;
  background-image: url('/Homepage_image.png');
  background-size: cover;
  background-position: center center;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 15%;
  height: 100%;
  background: none;
  z-index: 1;
}

.opacity-20 {
  opacity: 0.2;
}

.opacity-80 {
  opacity: 0.8;
}

@media (max-width: 1024px) {
  .hero-left {
    padding: 40px;
  }
}

@media (max-width: 599px) {
  .hero-page {
    padding: 12px;
  }

  .hero-left {
    padding: 24px;
  }

  .text-h3 {
    font-size: 2rem;
  }

  .gt-sm {
    display: none;
  }
}
</style>