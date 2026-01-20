<template>
  <q-page class="flex flex-center  ">
    <q-card flat bordered class="login-card q-pa-lg shadow-2 text-brown-9">
      <q-card-section class="text-center">
        <q-avatar size="100px" font-size="52px" color="brown-5" text-color="white" icon="local_cafe" class="q-mb-md" />
        <div class="text-h5 text-weight-bold">Welcome Back!</div>
        <div class="text-subtitle2 text-grey-7">กลิ่นกาแฟหอมๆ รอคุณอยู่...</div>
      </q-card-section>

      <q-card-section class="q-gutter-y-md">
        <q-input filled v-model="username" label="ชื่อผู้ใช้งาน" color="brown-5" label-color="brown-5"
          @keyup.enter="onLogin">
          <template v-slot:prepend>
            <q-icon name="person" color="brown-5" />
          </template>
        </q-input>

        <q-input filled v-model="password" type="password" label="รหัสผ่าน" color="brown-5" label-color="brown-5"
          @keyup.enter="onLogin">
          <template v-slot:prepend>
            <q-icon name="lock" color="brown-5" />
          </template>
        </q-input>
      </q-card-section>

      <q-card-section>
        <q-btn unelevated rounded color="brown-6" label="เข้าสู่ระบบ" class="full-width q-py-sm text-subtitle1 key"
          @click="onLogin" />
      </q-card-section>

      <!-- <q-card-section class="text-center q-pt-none">
        <div class="text-caption text-grey-6">© 2025 D_Coffee Management</div>
      </q-card-section> -->
    </q-card>

    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="help" color="brown-8" class="shadow-5" @click="openDialog">
        <q-tooltip anchor="center left" self="center right">
          ช่วยเหลือ
        </q-tooltip>
      </q-btn>
    </q-page-sticky>

  </q-page>

  <!-- --------------dialog------------------>

  <q-dialog v-model="dialog" backdrop-filter="blur(4px)">
    <q-card style="width: 350px; border-radius: 15px;">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6 text-brown-9">ติดต่อผู้ดูแลระบบ</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div class="column q-gutter-sm">
          <div class="row items-center">
            <q-icon name="phone" color="brown-5" size="sm" class="q-mr-sm" />
            <span>เบอร์โทร: 08x-xxx-xxxx</span>
          </div>
          <div class="row items-center">
            <q-icon name="chat" color="green" size="sm" class="q-mr-sm" />
            <span>Line: @D_Coffee</span>
          </div>
          <q-separator q-my-md />
          <div class="text-caption text-grey-7">
            * หากลืมรหัสผ่าน กรุณาติดต่อหัวหน้าสาขาเพื่อทำการรีเซ็ตใหม่
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="ตกลง" color="brown-5" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>

</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/authStore';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const $q = useQuasar();
const username = ref('');
const password = ref('');
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const dialog = ref(false);

const openDialog = () => {
  dialog.value = true
}
const onLogin = async () => {
  if (authStore.login(username.value, password.value)) {
    $q.notify({
      message: 'เข้าสู่ระบบสำเร็จ',
      color: 'positive',
      position: 'top',
    });
    const redirectToMange = route.query.redirect || '/home_page';
    await router.push(redirectToMange.toString());
  } else if (username.value === '' || password.value === '') {
    $q.notify({
      message: 'กรุณากรอกชื่อผู้ใช้งานและรหัสผ่านให้ครบถ้วน',
      color: 'yellow-9',
      position: 'top',
    });
  } else if (username.value !== 'user' || password.value !== '1234') {
    $q.notify({
      message: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง',
      color: 'negative',
      position: 'top',
    });
  }
};
</script>

<style scoped>
.login-card {
  width: 100%;
  max-width: 600px;
  border-radius: 24px;
  background: #ffffff;
}

.key:active {
  transform: translateY(2px) scale(.998);
  box-shadow: 0 4px 10px rgba(25, 20, 15, 0.06);
}

.q-page {
  background-image: url('coffee_bg.jpg') !important;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
</style>
