<template>
  <main class="page">
    <form class="box" @submit.prevent="save">
      <h1>{{ auth.user?.profile_completed ? 'Edit your profile' : 'Complete your profile' }}</h1>
      <p class="muted">Only church administrators can see these details. Fields marked * are required.</p>

      <div class="grid">
        <label v-for="f in fields" :key="f.key" :class="{ wide: f.wide }">
          <span>{{ f.label }}{{ f.required ? ' *' : '' }}</span>
          <select v-if="f.options" v-model="form[f.key]" class="input" :required="f.required">
            <option value="">Select</option>
            <option v-for="(text, value) in f.options" :key="value" :value="value">{{ text }}</option>
          </select>
          <input v-else v-model="form[f.key]" class="input" :type="f.type || 'text'" :required="f.required" :min="f.min" :max="f.max" :maxlength="f.length" />
        </label>
      </div>

      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <button class="btn-primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save profile' }}</button>
      <button type="button" class="link" @click="leave">Log out</button>
    </form>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const today = new Date().toISOString().slice(0, 10)

const fields = [
  { key: 'phone', label: 'Phone number', type: 'tel', required: true, length: 30 },
  { key: 'gender', label: 'Gender', required: true, options: { male: 'Male', female: 'Female' } },
  { key: 'residence', label: 'Where you live', required: true, length: 150 },
  { key: 'membership_status', label: 'Church membership', required: true, options: {
    member: 'Baptised member', attending: 'Attending, not yet baptised', visitor: 'Visitor', transferring: 'Transferring membership' } },
  { key: 'date_of_birth', label: 'Date of birth', type: 'date', max: today },
  { key: 'baptism_year', label: 'Year of baptism', type: 'number', min: 1900, max: new Date().getFullYear() },
  { key: 'home_church', label: 'Previous or home church', length: 150 },
  { key: 'ministry', label: 'Ministry you serve in or want to join', length: 100 },
  { key: 'occupation', label: 'Occupation', length: 100 },
  { key: 'emergency_contact', label: 'Emergency contact (name and phone)', length: 150 },
]

const form = reactive(Object.fromEntries(fields.map(f => [f.key, auth.user?.[f.key] ?? ''])))
const saving = ref(false)
const error = ref('')

async function save() {
  saving.value = true
  error.value = ''
  const data = { ...form, date_of_birth: form.date_of_birth || null, baptism_year: form.baptism_year || null }
  const result = await auth.updateProfile(data)
  saving.value = false
  if (result.success) return router.push('/dashboard')
  const details = Object.entries(result.error || {}).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${[v].flat().join(' ')}`)
  error.value = details.join('. ') || 'Your profile was not saved. Check your connection and try again.'
}

async function leave() {
  await auth.logout()
  router.push('/auth/login')
}
</script>

<style scoped>
.page { min-height: 100vh; display: flex; justify-content: center; align-items: flex-start; padding: 2rem 1rem; background: var(--color-bg-alt); }
.box { width: 100%; max-width: 40rem; display: flex; flex-direction: column; gap: 1rem; padding: 1.5rem; border: 1px solid var(--color-border); border-radius: 1rem; background: var(--color-surface); }
h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-heading); }
.muted { font-size: .875rem; color: var(--color-text-muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: .875rem; }
label span { display: block; margin-bottom: .3rem; font-size: .8rem; font-weight: 600; color: var(--color-heading); }
.input { width: 100%; font-size: 1rem; }
.error { font-size: .875rem; color: #dc2626; }
.link { font-size: .875rem; text-decoration: underline; color: var(--color-text-muted); }
</style>
