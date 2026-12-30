<template>
  <div class="space-y-6">
    <h1 class="font-heading text-2xl font-bold">Gallery</h1>
    <form class="card p-4 flex flex-col sm:flex-row gap-3" @submit.prevent="createAlbum">
      <input v-model.trim="title" class="input flex-1" placeholder="New album title" required />
      <button class="btn-primary" :disabled="busy">Create album</button>
    </form>
    <p v-if="message" role="status" class="text-sm">{{ message }}</p>
    <p v-if="!albums.length" class="text-sm text-gray-500">No albums yet. Create one, then add photos.</p>

    <article v-for="album in albums" :key="album.id" class="card p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-semibold">{{ album.title }} ({{ album.photos.length }})</h2>
        <div class="flex gap-2">
          <label class="btn-primary cursor-pointer">
            Add photos (select many)
            <input type="file" accept="image/*" multiple class="sr-only" :disabled="busy" @change="upload(album, $event)" />
          </label>
          <button type="button" class="text-sm text-red-600 px-2" :disabled="busy" @click="removeAlbum(album)">Delete album</button>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <figure v-for="photo in album.photos" :key="photo.id">
          <img :src="resolveMedia(photo.image_url)" :alt="photo.caption || album.title" class="w-full aspect-square object-cover rounded-lg" loading="lazy" />
          <button type="button" class="text-xs text-red-600 py-2" :disabled="busy" @click="removePhoto(photo)">Delete photo</button>
        </figure>
      </div>
    </article>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import galleryService from '@/services/galleryService.js'
import { resolveMedia } from '@/services/api.js'

const albums = ref([])
const title = ref('')
const busy = ref(false)
const message = ref('')

async function load() {
  const data = await galleryService.getAlbums({ page_size: 100 })
  albums.value = data?.results || data || []
}

async function run(task, done) {
  busy.value = true
  message.value = 'Working...'
  try {
    await task()
    await load()
    message.value = done
  } catch (err) {
    message.value = err?.detail || 'That did not work. Check that you are signed in as admin and try again.'
  } finally {
    busy.value = false
  }
}

const createAlbum = () => run(async () => {
  await galleryService.createAlbum({ title: title.value })
  title.value = ''
}, 'Album created.')

function upload(album, event) {
  const files = [...event.target.files]
  event.target.value = ''
  if (!files.length) return
  uploadAll(album, files)
}

// one request per photo suits mobile data, and one bad file does not stop the rest
async function uploadAll(album, files) {
  busy.value = true
  const failed = []
  for (const [i, file] of files.entries()) {
    message.value = `Uploading ${i + 1} of ${files.length}...`
    try {
      const data = new FormData()
      data.append('album', album.id)
      data.append('image', file)
      await galleryService.uploadPhoto(data)
    } catch {
      failed.push(file.name)
    }
  }
  await load().catch(() => {})
  message.value = `${files.length - failed.length} of ${files.length} photos uploaded.` +
    (failed.length ? ` Failed: ${failed.join(', ')}` : '')
  busy.value = false
}

function removePhoto(photo) {
  if (window.confirm('Delete this photo?')) run(() => galleryService.deletePhoto(photo.id), 'Photo deleted.')
}

function removeAlbum(album) {
  if (window.confirm(`Delete "${album.title}" and all its photos?`)) run(() => galleryService.deleteAlbum(album.id), 'Album deleted.')
}

onMounted(() => run(async () => {}, ''))
</script>
