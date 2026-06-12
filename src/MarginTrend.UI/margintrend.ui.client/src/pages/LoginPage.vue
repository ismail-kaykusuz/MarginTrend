<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { useAuth } from '../composables/useAuth.js'

const { login } = useAuth()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

const isPasswordError = computed(() => !!errorMessage.value)
const isDev = import.meta.env.DEV

async function onLogin() {
  errorMessage.value = ''
  if (!email.value?.trim() || !password.value?.trim()) {
    errorMessage.value = 'Kullanici adi ve sifre gerekli'
    return
  }
  loading.value = true
  try {
    const ok = await login(email.value.trim(), password.value)
    if (!ok) {
      if (isDev) {
        router.push('/dashboard')
        return
      }
      errorMessage.value = 'Kullanici adi veya sifre hatali.'
    } else {
      router.push('/dashboard')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mt-login-page">
    <Card class="mt-login-card-pv">
      <template #content>
        <div class="mt-login-brand">
          <div class="mt-logo-box"><span>MT</span></div>
          <span class="mt-logo-title">MarginTrend</span>
        </div>
        <h1 class="mt-login-title">Hoş geldiniz</h1>
        <p class="mt-login-sub">
          Process izleme ve trend yönetimi arayüzü. Giriş yapın veya geliştirme modunda devam edin.
        </p>
        <form @submit.prevent="onLogin" class="mt-login-form">
          <div class="mt-field-pv">
            <label for="login-email">Kullanici adi</label>
            <InputText
              id="login-email"
              v-model="email"
              placeholder="Kullanici adinizi girin"
              autocomplete="username"
              fluid
            />
          </div>
          <div class="mt-field-pv">
            <label for="login-password">Sifre</label>
            <Password
              id="login-password"
              v-model="password"
              placeholder="Sifrenizi girin"
              :feedback="false"
              toggle-mask
              fluid
              :invalid="isPasswordError"
            />
            <Message v-if="isPasswordError" severity="error" size="small" variant="simple">
              {{ errorMessage }}
            </Message>
          </div>
          <Button
            type="submit"
            label="Giris Yap"
            icon="pi pi-sign-in"
            :loading="loading"
            fluid
          />
        </form>
        <Message v-if="isDev" severity="secondary" size="small" variant="simple" class="mt-login-dev-hint">
          Dev modu: backend kapaliyken giris sonrasi dashboard acilir.
        </Message>
      </template>
    </Card>
    <span class="mt-login-footer">© 2026 MarginTrend</span>
  </div>
</template>

<style scoped>
.mt-login-card-pv {
  width: 100%;
  max-width: 420px;
}
.mt-login-card-pv :deep(.p-card-body) {
  padding: 2rem;
}
.mt-login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1.5rem;
}
.mt-login-title {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 8px;
}
.mt-login-sub {
  font-size: 13px;
  color: var(--p-text-muted-color, #64748b);
  margin: 0 0 1.5rem;
}
.mt-login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.mt-field-pv label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 6px;
  color: var(--p-text-muted-color, #64748b);
}
.mt-login-dev-hint {
  margin-top: 1rem;
}
</style>
