<template>
  <q-layout view="hHh Lpr lFf">
    <!-- <q-layout view="lHh Lpr lFf"> -->
    <q-header elevated style="background-color: #4b3621;">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title><q-icon name="local_cafe" size="24px" class="q-mr-sm" /> D-Coffee
        </q-toolbar-title>
        <q-item clickable v-ripple>
          <q-item-section avatar>
            <q-avatar>
              <img :src="userAvatar">
            </q-avatar>
          </q-item-section>
          <q-item-section><q-item-label>{{ authStore.user?.name || 'Guest' }}</q-item-label>
            <q-item-label caption class="text-white">
              {{ authStore.user?.role }}
            </q-item-label></q-item-section>

        </q-item>
        <div><q-btn icon="logout" @click="confirmLogout = true" style="background-color: #da3f3d;"></q-btn></div>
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

    <q-drawer class="sidebar" v-model="leftDrawerOpen" show-if-above bordered style="background-color: #f7f3ef;">
      <q-list>
        <q-item-label header> </q-item-label>

        <EssentialLink v-for="link in filteredLinks" :key="link.title" v-bind="link"
          @click="handleLinkAction(link.link)" />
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
import { ref, computed } from 'vue';
import EssentialLink, { type EssentialLinkProps } from 'components/EssentialLink.vue';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const confirmLogout = ref(false);

const linksList: EssentialLinkProps[] = [
  /*HomePage*/
  {
    title: 'หน้าแรก',
    caption: 'ภาพรวมระบบ',
    icon: 'home',
    link: '/home_page',
    roles: ['Supervisor', 'Manager', 'Employee']
  },
  /*POSPage*/
  {
    title: 'ขายสินค้า (POS)',
    caption: 'ขายสินค้าและชำระเงิน',
    icon: 'point_of_sale',
    link: 'pos_page',
    roles: ['Supervisor', 'Employee']
  },
  /*AttendancePage*/
  {
    title: 'ตารางกะงาน',
    caption: 'ตารางเวลาพนักงาน',
    icon: 'event_note',
    link: '/attendance_page',
    roles: ['Supervisor', 'Manager', 'Employee']
  },
  /*WorkshiftManagerPage*/
  {
    title: 'จัดการกะงาน',
    caption: 'จัดการกะงานพนักงาน',
    icon: 'article',
    link: '/attendance_manager_page',
    roles: ['Supervisor', 'Manager']
  },
  /*MemberPage*/
  {
    title: 'สมาชิก',
    caption: 'ข้อมูลสมาชิก',
    icon: 'person',
    link: '/member_page',
    roles: ['Supervisor', 'Manager']
  },
  /*ProductPage*/
  {
    title: 'ข้อมูลสินค้า',
    caption: 'จัดการรายการสินค้า',
    icon: 'inventory_2',
    link: '/product_page',
    roles: ['Supervisor', 'Manager']
  },
  /*SalaryPayMentPage*/
  {
    title: 'การจ่ายเงินเดือน',
    caption: 'จัดการและบันทึกการจ่ายเงินเดือน',
    icon: 'payments',
    link: '/salary_page',
    roles: ['Manager']
  },
  /*Check Stock*/
  {
    title: 'ตรวจสอบคลังวัตถุดิบ',
    caption: 'ตรวจสอบปริมาณวัตถุดิบคงเหลือ',
    icon: 'check_box',
    link: '/checkStock_page',
    roles: ['Supervisor', 'Manager']
  },
  /*StockPage*/
  {
    title: 'คลังวัตถุดิบ',
    caption: 'จัดการคลังวัตถุดิบ',
    icon: 'warehouse',
    link: '/stock_page',
    roles: ['Supervisor', 'Manager']
  },
  /*StockPage*/
  {
    title: 'ข้อมูลพนักงาน',
    caption: 'จัดการบัญชีพนักงาน',
    icon: 'assignment_ind',
    link: '/user_page',
    roles: ['Supervisor', 'Manager']
  },
  /*PromotionPage*/
  {
    title: 'จัดการโปรโมชั่น',
    caption: 'จัดการโปรโมชั่นและส่วนลด',
    icon: 'sell',
    link: '/promotion_page',
    roles: ['Supervisor', 'Manager']
  },
  /*ReceiptPage*/
  {
    title: 'ประวัติการขาย',
    caption: 'ประวัติการขายและใบเสร็จ',
    icon: 'receipt_long',
    link: '/receipt_page',
    roles: ['Supervisor', 'Manager']
  },

  {
    title: 'บันทึกการซื้อวัตถุดิบ',
    caption: 'บันทึกการซื้อวัตถุดิบของร้าน',
    icon: 'shopping_bag',
    link: '/buy_page',
    roles: ['Supervisor', 'Manager']
  },

  {
    title: 'ประวัติค่าใช้จ่าย',
    caption: 'ประวัติค่าใช้จ่ายของร้าน',
    icon: 'account_balance_wallet',
    link: '/expense_page',
    roles: ['Supervisor', 'Manager']
  },
];

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

function handleLinkAction(link: string | undefined) {
  if (link === "pos_page") {
    leftDrawerOpen.value = false;
  }
}


const userAvatar = computed(() => {
  const user = authStore.user;
  if (user && user.avatar && user.avatar !== '#') {
    return user.avatar;
  }
  return 'https://cdn.quasar.dev/img/boy-avatar.jpg';
});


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

const filteredLinks = computed(() => {
  const userRole = authStore.user?.role || '';

  return linksList.filter(link => {
    if (!link.roles) return true;
    return link.roles.includes(userRole);
  });
});

</script>
<style scoped>
.btnLogout {
  display: flex;
  margin-top: 200px;
  margin-left: 50px;
  text-align: center;

}

:deep(.sidebar .q-item) {
  border-radius: 10px;
  margin: 4px 8px;
  transition: background-color 0.2s ease;
}

/* เปลี่ยนสีตัวอักษรตอนอยู่หน้าปัจจุบัน (active) */
:deep(.q-router-link--active .q-item__label) {
  color: #6f4e37 !important;
  /* น้ำตาลกาแฟ */
  font-weight: 600;
}

/* เปลี่ยนสี caption ตอน active */
:deep(.q-router-link--active .q-item__label--caption) {
  color: #8b6a4f !important;
}

/* เปลี่ยนสี icon ตอน active */
:deep(.q-router-link--active .q-icon) {
  color: #6f4e37 !important;
}
</style>
