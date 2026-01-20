<template>
  <q-page class="hero-page">
    <q-card class="hero-card">
      <div class="row items-center full-height">

        <!-- LEFT -->
        <div class="col-12 col-md-5 hero-left">
          <div class="hero-title">Welcome to D-Coffee</div>
          <div class="hero-subtitle">
            Some mornings don’t need answers, just a good cup of coffee. ☕🌞
          </div>

          <div class="row q-gutter-md q-mt-lg">
            <q-btn color="brown-7" size="lg" rounded label="Order Now!" @click="$router.push('/pos_page')" />
            <!-- <q-btn color="brown-7" size="lg" rounded label="ดูภาพรวมวันนี้" /> -->
            <!-- <div class="text1">ระบบPOSโดย Complier Group</div> -->
            <div class="row q-col-gutter-md q-mb-lg">
            </div>
          </div>

          <div class="col-12 col-sm-6 col-md-3" style="padding-top: 30px; width: 200px;">
            <q-card class="summary-card bg-brown-1" @click="$router.push('/expense_page')">
              <q-card-section>
                <div class="row items-center">
                  <q-icon name="payments" size="32px" color="brown-7" />
                  <div class="q-ml-md">
                    <div class="text-caption text-grey-7">รายจ่ายรวมทั้งหมด</div>
                    <div class="text-h6 text-brown-9">฿ 2,700</div>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>

        </div>

        <!-- RIGHT -->
        <div class="col-12 col-md-7 hero-right">
          <div class="hero-image"></div>
        </div>

      </div>
    </q-card>
  </q-page>

</template>

<script setup lang="ts">
//
</script>

<style scoped>
.hero-card {
  flex: 1;
  width: 100%;
  /* height: 700px; */
  border-radius: 22px;
  overflow: hidden;
  background: linear-gradient(180deg, #fffaf5, #f3e7d7);
}

.hero-page {
  min-height: calc(100vh - 64px);
  display: flex;
}

.hero-left {
  padding: 100px;
}

.hero-title {
  font-size: 34px;
  font-weight: 700;
  color: #4b2e1f;
}

.hero-subtitle {
  font-size: 18px;
  color: #8a6d55;
  margin-top: 8px;
  line-height: 1.4;
}

/* เงารูปด้านขวา */
.hero-image::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to left,
      rgba(0, 0, 0, 0.05),
      rgba(111, 78, 55, 0.35));
}

/* พื้นหลัง */
.hero-image {
  width: 1200px;
  height: 100%;
  background-image: url('/Homepage_image.png');
  background-size: cover;
  background-position: center 90%;
}

.hero-right {
  height: 100%;
  position: relative;
}

/* .text1 {
  position: fixed;
  left: 16px;
  bottom: 12px;
  font-size: 13px;
  color: #8a6d55;
} */

.summary-card {
  border-radius: 14px;
  transition: 0.2s;
}

.summary-card:hover {
  transform: translateY(-4px);
}
</style>
