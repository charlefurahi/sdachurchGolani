<template>
  <section class="wrap">
    <h1>Church Announcements</h1>
    <p v-if="loading" role="status">Loading announcements...</p>
    <p v-else-if="error" role="alert">Announcements could not be loaded. Please refresh the page.</p>
    <p v-else-if="!items.length">There are no announcements yet.</p>
    <div v-for="group in groups" :key="group.title">
      <h2>{{ group.title }}</h2>
      <div class="grid"><PdfCard v-for="a in group.items" :key="a.id" :item="a" /></div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import PdfCard from '@/components/common/PdfCard.vue'
import announcementService from '@/services/announcementService'

const items = ref([])
const loading = ref(true)
const error = ref(false)
const groups = computed(() => [
  { title: 'Today', items: items.value.filter(a => a.is_today) },
  { title: 'Other days', items: items.value.filter(a => !a.is_today) },
].filter(g => g.items.length))

onMounted(async () => {
  try {
    const res = await announcementService.getAll({ page_size: 100 })
    items.value = res?.results ?? res
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.wrap { max-width: 68rem; margin: 0 auto; padding: 7rem 1rem 3rem; display: grid; gap: 1.5rem; }
h1 { font-size: clamp(1.6rem, 6vw, 2.5rem); font-weight: 700; color: var(--color-heading); }
h2 { margin-bottom: .75rem; font-size: 1.15rem; font-weight: 700; color: var(--color-heading); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr)); gap: 1rem; }
</style>
