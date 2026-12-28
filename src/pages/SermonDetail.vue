<template>
  <section class="detail">
    <div class="detail__wrap">
      <RouterLink to="/sermons" class="back">← All sermons</RouterLink>

      <p v-if="loading" role="status">Loading sermon...</p>
      <div v-else-if="error" role="alert">
        <p>{{ error }}</p>
        <button type="button" class="btn-primary" @click="load">Try again</button>
      </div>

      <article v-else-if="sermon">
        <p v-if="sermon.category" class="section-tag">{{ sermon.category }}</p>
        <h1>{{ sermon.title }}</h1>
        <p class="meta">{{ meta }}</p>

        <div v-if="embed" class="video">
          <iframe :src="embed" :title="sermon.title" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>
        </div>
        <img v-else-if="sermon.thumbnail_url" :src="resolveMedia(sermon.thumbnail_url)" alt="" class="poster" />

        <audio v-if="sermon.audio_file_url" :src="resolveMedia(sermon.audio_file_url)" controls preload="metadata"></audio>

        <p v-if="sermon.scripture" class="scripture">{{ sermon.scripture }}</p>
        <p v-if="sermon.description" class="body">{{ sermon.description }}</p>

        <div class="actions">
          <a v-if="sermon.video_url && !embed" :href="sermon.video_url" target="_blank" rel="noopener" class="btn-primary">Watch video</a>
          <a v-if="sermon.pdf_transcript_url" :href="resolveMedia(sermon.pdf_transcript_url)" target="_blank" rel="noopener" class="btn-primary">Open transcript (PDF)</a>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import sermonService from '@/services/sermonService'
import { resolveMedia } from '@/services/api'

const route = useRoute()
const sermon = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  const id = route.params.id
  if (!id) return
  loading.value = true
  error.value = ''
  sermon.value = null
  try {
    const data = await sermonService.getById(id)
    if (id === route.params.id) sermon.value = data
  } catch {
    error.value = 'This sermon could not be loaded. It may have been removed, or the connection is slow.'
  } finally {
    loading.value = false
  }
}
watch(() => route.params.id, load, { immediate: true })

const meta = computed(() => {
  const s = sermon.value
  const date = s.preach_date
    ? new Date(s.preach_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
  return [s.speaker_details?.full_name, date].filter(Boolean).join(' · ')
})

const embed = computed(() => {
  const id = sermon.value?.video_url?.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|live|shorts)\/)([\w-]{11})/)?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : ''
})
</script>

<style scoped>
.detail { padding: 7rem 1.25rem 4rem; }
.detail__wrap { max-width: 48rem; margin: 0 auto; }
.back { display: inline-block; margin-bottom: 1.5rem; padding: .5rem 0; font-weight: 600; color: var(--color-text-muted); }
h1 { font-size: clamp(1.6rem, 5vw, 2.5rem); font-weight: 700; line-height: 1.2; color: var(--color-heading); overflow-wrap: anywhere; }
.meta { margin: .5rem 0 1.5rem; color: var(--color-text-muted); }
.video { aspect-ratio: 16 / 9; overflow: hidden; border-radius: 1rem; }
.video iframe { width: 100%; height: 100%; border: 0; }
.poster { width: 100%; max-height: 24rem; object-fit: cover; border-radius: 1rem; }
audio { width: 100%; margin-top: 1.25rem; }
.scripture { margin-top: 1.5rem; font-weight: 600; color: var(--color-heading); }
.body { margin-top: 1rem; line-height: 1.8; white-space: pre-line; color: var(--color-text-muted); }
.actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.5rem; }
</style>
