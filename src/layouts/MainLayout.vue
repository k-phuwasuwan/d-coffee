<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title><q-icon name="local_cafe" size="24px" class="q-mr-sm" /> D-Coffee
        </q-toolbar-title>
        <q-item clickable v-ripple>
          <q-item-section avatar>
            <q-avatar>
              <img src="https://cdn.quasar.dev/img/boy-avatar.png">
            </q-avatar>
          </q-item-section>
          <q-item-section>Image avatar<q-item-section>role</q-item-section></q-item-section>

        </q-item>
        <div><q-btn icon="logout" @click="confirmLogout = true"></q-btn></div>
      </q-toolbar>
    </q-header>

    <q-dialog v-model="confirmLogout" persistent>
      <q-card style="min-width: 300px; border-radius: 15px">
        <q-card-section class="row items-center">
          <q-avatar icon="logout" color="brown-1" text-color="brown-9" />
          <span class="q-ml-sm text-h6 text-brown-9">ยืนยันการออกจากระบบ</span>
        </q-card-section>

        <q-card-section class="q-pt-none text-grey-8">
          คุณต้องการออกจากระบบ D-Coffee ใช่หรือไม่?
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ยกเลิก" color="grey-7" v-close-popup />
          <q-btn unelevated label="ออกจากระบบ" color="brown-6" rounded @click="handleLogoutAction" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header> </q-item-label>

        <EssentialLink v-for="link in linksList" :key="link.title" v-bind="link" />
      </q-list>

    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useAuthStore } from 'src/stores/authStore';
const authStore = useAuthStore();
import { ref } from 'vue';
import EssentialLink, { type EssentialLinkProps } from 'components/EssentialLink.vue';
import { useQuasar } from 'quasar';
// import type { User } from 'src/Models';
const $q = useQuasar();
const confirmLogout = ref(false);

const linksList: EssentialLinkProps[] = [
  {
    title: 'HomePage',
    caption: 'HomePage',
    icon: 'home',
    link: '/home_page',
  },
  {
    title: 'PosPage',
    caption: 'PosPage',
    icon: 'point_of_sale',
    link: 'pos_page',
  },
  {
    title: 'AttendancePage',
    caption: 'AttendancePage',
    icon: 'article',
    link: '/attendance_page',
  },
  {
    title: 'MemberPage',
    caption: 'MemberPage',
    icon: 'person',
    link: '/member_page',
  },
  {
    title: 'ProductPage',
    caption: 'ProductPage',
    icon: 'inventory_2',
    link: '/product_page',
  },
  {
    title: 'SalaryPayMentPage',
    caption: 'SalaryPayMentPage',
    icon: 'payments',
    link: '/salary_page',
  },
  {
    title: 'StockPage',
    caption: 'StockPage',
    icon: 'warehouse',
    link: '/stock_page',
  },
  {
    title: 'UserPage',
    caption: 'UserPage',
    icon: 'assignment_ind',
    link: '/user_page',
  },
  {
    title: 'PromotionPage',
    caption: 'PromotionPage',
    icon: 'sell',
    link: '/promotion_page',
  },
];

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

async function handleLogoutAction() {
  confirmLogout.value = false; // ปิด Popup

  await authStore.logout(); // เรียกฟังก์ชัน logout จาก store

  $q.notify({
    message: 'ออกจากระบบสำเร็จ',
    color: 'red',
    position: 'top',
    icon: 'check'
  });

}

</script>
<style scoped>
.btnLogout {
  display: flex;
  margin-top: 200px;
  margin-left: 50px;
  text-align: center;

}
</style>
