<template>
  <div class="space-y-6">
    <h1 class="font-heading text-2xl font-bold">Announcements</h1>
    <form ref="formEl" class="card p-4 grid gap-3 sm:grid-cols-2" @submit.prevent="save">
      <label class="sm:col-span-2"><span class="label">Title *</span><input v-model.trim="form.title" class="input w-full" required maxlength="255" /></label>
      <label><span class="label">Date *</span><input v-model="form.announcement_date" type="date" class="input w-full" required /></label>
      <label><span class="label">PDF {{ editing ? '(only to replace)' : '*' }}</span><input type="file" accept="application/pdf,.pdf" class="input w-full" :required="!editing" @change="pdf = $event.target.files[0]" /></label>
      <label class="flex items-center gap-2"><input v-model="form.is_published" type="checkbox" /> Published</label>
      <div class="flex gap-3 sm:justify-end">
        <button v-if="editing" type="button" class="underline" @click="reset">Cancel</button>
        <button class="btn-primary" :disabled="busy">{{ busy ? 'Saving...' : editing ? 'Save changes' : 'Add announcement' }}</button>
      </div>
    </form>
    <p v-if="message" role="status" class="text-sm">{{ message }}</p>
    <ul class="card divide-y">
      <li v-for="a in items" :key="a.id" class="p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0"><p class="font-semibold break-words">{{ a.title }}</p><p class="text-xs text-gray-500">{{ a.announcement_date }}{{ a.is_published ? '' : ' (hidden)' }}</p></div>
        <div class="flex gap-4 text-sm">
          <a v-if="a.pdf_file_url" :href="resolveMedia(a.pdf_file_url)" target="_blank" rel="noopener" class="underline">View PDF</a>
          <button type="button" class="underline" @click="edit(a)">Edit</button>
          <button type="button" class="text-red-600" @click="remove(a)">Delete</button>
        </div>
      </li>
      <li v-if="!items.length" class="p-4 text-sm text-gray-500">No announcements yet.</li>
    </ul>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import announcementService from '@/services/announcementService'
import { resolveMedia } from '@/services/api'

const today = () => new Date().toLocaleDateString('en-CA')
const blank = () => ({ title: '', announcement_date: today(), is_published: true })
const form = reactive(blank())
const formEl = ref(null)
const items = ref([])
const editing = ref(null)
const busy = ref(false)
const message = ref('')
let pdf = null

async function load() {
  try {
    const res = await announcementService.getAll({ page_size: 100 })
    items.value = res?.results ?? res
  } catch {
    message.value = 'Announcements could not be loaded.'
  }
}

function reset() {
  formEl.value.reset()
  Object.assign(form, blank())
  editing.value = null
  pdf = null
}

function edit(a) {
  reset()
  editing.value = a.id
  Object.assign(form, { title: a.title, announcement_date: a.announcement_date, is_published: a.is_published })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function save() {
  busy.value = true
  message.value = ''
  const data = new FormData()
  Object.entries(form).forEach(([k, v]) => data.append(k, v))
  if (pdf) data.append('pdf_file', pdf)
  try {
    await (editing.value ? announcementService.update(editing.value, data) : announcementService.create(data))
    reset()
    await load()
    message.value = 'Saved.'
  } catch (err) {
    message.value = err?.detail || Object.entries(err || {}).map(([k, v]) => `${k}: ${[v].flat().join(' ')}`).join('. ') || 'Not saved.'
  } finally {
    busy.value = false
  }
}

async function remove(a) {
  if (!window.confirm(`Delete "${a.title}"?`)) return
  try {
    await announcementService.delete(a.id)
    await load()
  } catch {
    message.value = 'Not deleted. Try signing in again.'
  }
}

onMounted(load)
</script>
