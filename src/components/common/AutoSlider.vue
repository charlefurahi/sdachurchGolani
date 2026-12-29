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
.slider > :deep(*) { flex: 0 0 min(80%, 270px); scroll-snap-align: start; }
.slider > :deep(:first-child) { margin-left: auto; }
.slider > :deep(:last-child) { margin-right: auto; }
@media (max-width: 640px) {
  .slider { gap: .75rem; }
  .slider > :deep(*) { flex-basis: 88%; }
  .slider > :deep(:only-child) { flex-basis: 100%; }
}
</style>
