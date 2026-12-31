<template>
  <article class="pdf">
    <a class="thumb" :href="url || undefined" target="_blank" rel="noopener" :aria-label="`View ${item.title}`">
      <svg viewBox="0 0 48 56" aria-hidden="true">
        <path d="M6 2h24l12 12v38a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#fff" />
        <path d="M30 2v12h12z" fill="#cbd5e1" />
        <rect y="28" width="34" height="16" rx="3" fill="#dc2626" />
        <text x="17" y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">PDF</text>
      </svg>
      <span v-if="item.is_today" class="today">Today</span>
    </a>
    <div class="body">
      <h3>{{ item.title }}</h3>
      <p>{{ date }}</p>
      <div v-if="url" class="actions">
        <a :href="url" target="_blank" rel="noopener" class="btn-primary">View</a>
        <a :href="download" download class="save">Download</a>
      </div>
      <p v-else>No PDF attached</p>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { resolveMedia } from '@/services/api'

const props = defineProps({ item: { type: Object, required: true } })
const url = computed(() => (props.item.pdf_file_url ? resolveMedia(props.item.pdf_file_url) : ''))
// Supabase sends the file as a download when ?download is added
const download = computed(() => (url.value.includes('/storage/v1/object/') ? `${url.value}?download=` : url.value))
const date = computed(() => new Date(`${props.item.announcement_date}T00:00:00`)
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
</script>

<style scoped>
.pdf { display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--color-border); border-radius: .875rem; background: var(--color-surface); }
.thumb { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; background: #1e4a72; }
svg { height: 62%; }
.today { position: absolute; top: .6rem; left: .6rem; padding: .2rem .6rem; border-radius: 999px; background: #f4d03f; color: #14304d; font-size: .7rem; font-weight: 700; }
.body { flex: 1; display: flex; flex-direction: column; gap: .4rem; padding: .875rem; }
h3 { font-size: 1rem; font-weight: 700; line-height: 1.35; color: var(--color-heading); overflow-wrap: anywhere; }
p { font-size: .8rem; color: var(--color-text-muted); }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: .875rem; margin-top: auto; padding-top: .4rem; }
.save { font-size: .875rem; font-weight: 600; text-decoration: underline; color: var(--color-heading); }
</style>
