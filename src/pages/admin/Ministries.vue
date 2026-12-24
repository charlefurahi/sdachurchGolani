<template>
  <div class="mx-auto max-w-2xl space-y-3">
    <p class="text-sm opacity-70">Choose a ministry to update its leader, meeting details and poster.</p>
    <label class="block text-sm font-medium">Ministry
      <select v-model="selected" class="field" @change="pick">
        <option v-for="m in list" :key="m.id" :value="m.id">{{ m.parent_id ? '— ' : '' }}{{ m.name }}</option>
      </select>
    </label>
    <template v-if="selected">
      <label class="block text-sm font-medium">Leader
        <select v-model="form.leader" class="field">
          <option value="">Not assigned</option>
          <option v-for="l in leaders" :key="l.id" :value="l.id">{{ l.full_name }} ({{ l.role_title }})</option>
        </select>
      </label>
      <p class="text-sm opacity-70">To add a leader or change their photo, phone or email, use the Leadership page.</p>
      <label v-for="(label, key) in fields" :key="key" class="block text-sm font-medium">{{ label }}
        <textarea v-if="key === 'description'" v-model="form[key]" rows="4" class="field"></textarea>
        <input v-else v-model="form[key]" class="field" />
      </label>
      <label class="block text-sm font-medium">Poster image
        <input :key="`${selected}-${uploads}`" type="file" accept="image/*" class="field" @change="poster = $event.target.files[0]" />
      </label>
      <button class="field font-semibold" :disabled="saving || !leaders.length && form.leader !== ''" @click="save">{{ saving ? 'Saving' : 'Save changes' }}</button>
    </template>
    <p role="status" class="text-sm">{{ message }}</p>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import ministryService from '@/services/ministryService'
import leadershipService from '@/services/leadershipService'

const fields = { meeting_day: 'Meeting day', meeting_time: 'Meeting time', location: 'Meeting place', description: 'Description' }
const list = ref([])
const leaders = ref([])
const selected = ref('')
const form = reactive({})
const poster = ref(null)
const uploads = ref(0)
const saving = ref(false)
const message = ref('')

// Group each sub-ministry under its main ministry.
async function load () {
  const all = await ministryService.getAll()
  list.value = all.filter(m => !m.parent_id)
    .flatMap(main => [main, ...all.filter(m => m.parent_id === main.id)])
}

function pick () {
  const item = list.value.find(m => m.id === selected.value)
  Object.keys(fields).forEach(k => { form[k] = item?.[k] ?? '' })
  form.leader = item?.leader_id ?? ''
  poster.value = null
  uploads.value++
  message.value = ''
}

async function save () {
  // Only ministries loaded from the backend have a numeric id.
  if (typeof selected.value !== 'number') {
    message.value = 'Not saved. The ministries could not be loaded from the server. Reload the page.'
    return
  }
  saving.value = true
  const data = new FormData()
  Object.keys(fields).forEach(k => data.append(k, form[k]))
  data.append('leader', form.leader)
  if (poster.value) data.append('poster_image', poster.value)
  try {
    await ministryService.update(selected.value, data)
    await load()
    pick()
    message.value = 'Changes saved'
  } catch (error) {
    message.value = `Not saved. ${error?.detail || Object.values(error || {}).flat().find(v => typeof v === 'string') || 'Check your connection.'}`
  }
  saving.value = false
}

onMounted(async () => {
  await load()
  try {
    const res = await leadershipService.getAll({ page_size: 100 })
    leaders.value = res?.results ?? res
  } catch {
    message.value = 'Could not load the leader list. Reload the page before saving.'
  }
})
</script>

<style scoped>
.field { display:block; width:100%; margin-top:.25rem; padding:.6rem .75rem; border:1px solid var(--color-border); border-radius:.5rem; background:var(--color-surface); color:var(--color-text-main); }
</style>
