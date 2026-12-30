<template>
  <section class="wrap">
    <header class="hello">
      <div>
        <h1>Welcome, {{ user.first_name || 'friend' }}</h1>
        <p>{{ statusText }}</p>
      </div>
      <div class="actions">
        <RouterLink to="/complete-profile" class="btn-primary">Edit profile</RouterLink>
        <button type="button" class="out" @click="leave">Log out</button>
      </div>
    </header>

    <div class="tiles">
      <RouterLink v-for="t in tiles" :key="t.to" :to="t.to" class="tile">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="t.icon" /></svg>
        <span>{{ t.label }}</span>
      </RouterLink>
    </div>

    <dl class="details">
      <div v-for="row in rows" :key="row[0]"><dt>{{ row[0] }}</dt><dd>{{ row[1] || 'Not provided' }}</dd></div>
    </dl>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const user = computed(() => auth.user || {})
const statusText = computed(() => ({
  member: 'Baptised member', attending: 'Attending, not yet baptised', visitor: 'Visitor', transferring: 'Transferring membership',
}[user.value.membership_status] || 'Golani SDA Church'))

const rows = computed(() => [
  ['Email', user.value.email], ['Phone', user.value.phone], ['Lives in', user.value.residence],
  ['Ministry', user.value.ministry], ['Home church', user.value.home_church],
])

const tiles = [
  { to: '/events', label: 'Events', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  { to: '/sermons', label: 'Sermons', icon: 'M8 5l11 7-11 7z' },
  { to: '/announcements', label: 'Announcements', icon: 'M4 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6' },
  { to: '/ministries', label: 'Ministries', icon: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 5M18 15a5 5 0 0 1 3 5' },
  { to: '/gallery', label: 'Gallery', icon: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4' },
  { to: '/contact', label: 'Contact', icon: 'M3 6h18v12H3zM3 7l9 7 9-7' },
]

async function leave() {
  await auth.logout()
  router.push('/auth/login')
}

onMounted(() => auth.fetchUser())
</script>

<style scoped>
.wrap { max-width: 60rem; margin: 0 auto; padding: 7rem 1rem 3rem; display: grid; gap: 1.25rem; }
.hello { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; padding: 1.5rem; border-radius: 1rem; background: #1e4a72; color: #fff; }
.hello h1 { font-size: clamp(1.4rem, 5vw, 2rem); font-weight: 700; color: #fff; overflow-wrap: anywhere; }
.actions { display: flex; align-items: center; gap: 1rem; }
.out { text-decoration: underline; color: #fff; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: .75rem; }
.tile { display: flex; flex-direction: column; align-items: center; gap: .5rem; padding: 1.25rem .5rem; border: 1px solid var(--color-border); border-radius: .875rem; background: var(--color-surface); color: var(--color-heading); font-size: .9rem; font-weight: 600; }
.tile svg { width: 1.75rem; height: 1.75rem; color: #ca8a04; }
.details { padding: .5rem 1.25rem; border: 1px solid var(--color-border); border-radius: .875rem; background: var(--color-surface); }
.details div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; padding: .7rem 0; border-bottom: 1px solid var(--color-border); }
.details div:last-child { border: 0; }
dt { color: var(--color-text-muted); }
dd { color: var(--color-heading); overflow-wrap: anywhere; }
</style>
