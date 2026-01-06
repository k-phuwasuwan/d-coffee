<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card flat bordered class="login-card q-pa-lg shadow-2 text-brown-9">
      <q-card-section class="text-center">
        <q-avatar
          size="100px"
          font-size="52px"
          color="brown-5"
          text-color="white"
          icon="local_cafe"
          class="q-mb-md"
        />
        <div class="text-h5 text-weight-bold">Welcome Back!</div>
        <div class="text-subtitle2 text-grey-7">กลิ่นกาแฟหอมๆ รอคุณอยู่...</div>
      </q-card-section>

      <q-card-section class="q-gutter-y-md">
        <q-input
          filled
          v-model="username"
          label="ชื่อผู้ใช้งาน"
          color="brown-5"
          label-color="brown-5"
        >
          <template v-slot:prepend>
            <q-icon name="person" color="brown-5" />
          </template>
        </q-input>

        <q-input
          filled
          v-model="password"
          type="password"
          label="รหัสผ่าน"
          color="brown-5"
          label-color="brown-5"
        >
          <template v-slot:prepend>
            <q-icon name="lock" color="brown-5" />
          </template>
        </q-input>
      </q-card-section>

      <q-card-section>
        <q-btn
          unelevated
          rounded
          color="brown-6"
          label="เข้าสู่ระบบ"
          class="full-width q-py-sm text-subtitle1"
          @click="onLogin"
        />
      </q-card-section>

      <q-card-section class="text-center q-pt-none">
        <div class="text-caption text-grey-6">© 2025 D_Coffee Management</div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/authStore';
// import { useUserStore } from 'src/stores/user-store';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
const $q = useQuasar();
const username = ref('');
const password = ref('');
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const onLogin = async () => {
  if (authStore.login(username.value, password.value)) {
    $q.notify({
      message: 'เข้าสู่ระบบสำเร็จ',
      color: 'positive',
      position: 'top',
    });
    const redirectTo = route.query.redirect || '/home_page';
    await router.push(redirectTo.toString());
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
  max-width: 400px;
  border-radius: 24px;
  background: #ffffff;
}

.q-page {
  background: linear-gradient(135deg, #efebe9 0%, #d7ccc8 100%);
}
</style>
