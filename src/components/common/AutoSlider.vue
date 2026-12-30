<template>
  <div ref="track" class="slider" @mouseenter="paused = true" @mouseleave="paused = false"
    @focusin="paused = true" @focusout="paused = false" @touchstart.passive="hold">
    <slot />
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const track = ref(null)
const paused = ref(false)
let timer, resume

// after a swipe, wait before moving again
function hold() {
  paused.value = true
  clearTimeout(resume)
  resume = setTimeout(() => (paused.value = false), 8000)
}

function next() {
  const el = track.value
  if (!el || paused.value || document.hidden || el.children.length < 2) return
  if (el.scrollWidth <= el.clientWidth + 4) return
  const step = el.children[1].offsetLeft - el.children[0].offsetLeft
  const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
  el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' })
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(next, 5000)
})
onBeforeUnmount(() => { clearInterval(timer); clearTimeout(resume) })
</script>

<style scoped>
.slider { display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: .75rem; scrollbar-width: none; }
.slider::-webkit-scrollbar { display: none; }
.slider > :deep(*) { flex: 0 0 min(88%, 320px); scroll-snap-align: start; }
.slider > :deep(:first-child) { margin-left: auto; }
.slider > :deep(:last-child) { margin-right: auto; }
@media (max-width: 640px) {
  .slider { gap: .75rem; }
  .slider > :deep(*) { flex-basis: 88%; }
  .slider > :deep(:only-child) { flex-basis: 100%; }
}
</style>

<style scoped>
/* YouTube-style preview: 16:9 thumbnail, text underneath, whole card clickable */
.slider :deep(.sermon-card), .slider :deep(.event-card) { position: relative; background: transparent; border: 0; box-shadow: none; border-radius: 0; cursor: pointer; }
.slider :deep(.sermon-card .sermon-card__media), .slider :deep(.event-card .event-card__media) { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; border-radius: .75rem; overflow: hidden; }
.slider :deep(.sermon-card .sermon-card__media img) { width: 100%; height: 100%; object-fit: cover; }
.slider :deep(.event-card .event-card__media img) { width: 100%; height: 100%; object-fit: contain; }
.slider :deep(.sermon-card .sermon-card__content), .slider :deep(.event-card .event-card__content) { padding: .6rem .15rem 0; }
.slider :deep(.sermon-card h3), .slider :deep(.event-card h3) { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0 0 .2rem; font-family: var(--font-display); font-size: 1rem; font-weight: 700; line-height: 1.35; }
.slider :deep(.sermon-card .sermon-card__speaker), .slider :deep(.sermon-card .sermon-card__date),
.slider :deep(.event-card .event-card__speaker), .slider :deep(.event-card .event-card__date-text) { margin: 0; font-size: .8rem; line-height: 1.5; color: var(--color-text-muted); }
.slider :deep(.sermon-card .sermon-card__category), .slider :deep(.sermon-card .sermon-card__scripture), .slider :deep(.sermon-card .sermon-card__views), .slider :deep(.sermon-card .sermon-card__listen),
.slider :deep(.event-card .event-card__category), .slider :deep(.event-card .event-card__subtitle), .slider :deep(.event-card .event-card__verse), .slider :deep(.event-card .event-card__meta),
.slider :deep(.event-card .event-card__description), .slider :deep(.event-card .event-card__capacity), .slider :deep(.event-card .event-card__registered), .slider :deep(.event-card .event-card__date) { display: none; }
/* the Details link is stretched over the card */
.slider :deep(.sermon-card__footer), .slider :deep(.sermon-card__actions), .slider :deep(.event-card__footer) { position: static; margin: 0; padding: 0; border: 0; min-height: 0; }
.slider :deep(.sermon-card .sermon-card__details), .slider :deep(.event-card .event-card__details) { position: static; display: block; height: 0; min-height: 0; margin: 0; padding: 0; border: 0; font-size: 0; background: none; transform: none; }
.slider :deep(.sermon-card__details)::after, .slider :deep(.event-card__details)::after { content: ''; position: absolute; inset: 0; z-index: 3; }
.slider :deep(.sermon-card:focus-within), .slider :deep(.event-card:focus-within) { outline: 2px solid #eab308; outline-offset: 2px; }
</style>
