<template>
  <div>
    <div class="page-hero">
      <div class="page-hero__inner">
        <div class="container-custom text-center">
          <p class="section-tag text-blue-400 mb-3">Get in Touch</p>
          <h1 class="font-heading text-4xl md:text-5xl font-bold text-white mb-3">Contact Us</h1>
          <div class="divider-blue-center mb-4"></div>
          <p class="text-blue-200 max-w-xl mx-auto">We'd love to hear from you. Reach out for prayer, information, or to connect with our church family.</p>
        </div>
      </div>
    </div>

    <section class="section bg-white dark:bg-navy-900">
      <div class="container-custom">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <!-- Contact Form -->
          <div class="lg:col-span-2 min-w-0">
            <h2 class="font-heading text-2xl font-bold text-navy-800 dark:text-white mb-6">Send Us a Message</h2>
            <form @submit.prevent="submitForm" class="space-y-5">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label class="label">First Name *</label><input v-model="form.firstName" class="input" required /></div>
                <div><label class="label">Last Name *</label><input v-model="form.lastName" class="input" required /></div>
              </div>
              <div><label class="label">Email Address *</label><input v-model="form.email" type="email" class="input" required /></div>
              <div><label class="label">Phone Number</label><input v-model="form.phone" type="tel" class="input" /></div>
              <div>
                <label class="label">Subject *</label>
                <select v-model="form.subject" class="select" required>
                  <option value="">Select a subject...</option>
                  <option>General Inquiry</option>
                  <option>Prayer Request</option>
                  <option>Baptismal Classes</option>
                  <option>Pastoral Appointment</option>
                  <option>Event Information</option>
                  <option>Membership Transfer</option>
                  <option>Volunteer / Ministry</option>
                </select>
              </div>
              <div><label class="label">Message *</label><textarea v-model="form.message" class="textarea" rows="5" required placeholder="How can we help you?"></textarea></div>
              <div class="flex items-center gap-3">
                <input v-model="form.prayerRequest" type="checkbox" id="prayer" class="w-4 h-4 accent-primary-600" />
                <label for="prayer" class="text-sm text-gray-600 dark:text-gray-300">This is a prayer request (handled with confidentiality)</label>
              </div>
              <button type="submit" :disabled="sending" class="btn-primary btn-lg w-full sm:w-auto">
                {{ sending ? 'Sending...' : sent ? 'Message sent' : 'Send Message' }}
              </button>
              <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>
            </form>
          </div>

          <!-- Contact Info -->
          <aside class="min-w-0">
            <h2 class="font-heading text-2xl font-bold text-navy-800 dark:text-white mb-4">Contact Information</h2>
            <ul class="info">
              <li v-for="item in contactInfo" :key="item.label">
                <span class="info__icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="item.icon" /></svg>
                </span>
                <div class="min-w-0">
                  <h3>{{ item.label }}</h3>
                  <component :is="item.href ? 'a' : 'p'" v-for="line in item.lines" :key="line" :href="item.href">{{ line }}</component>
                </div>
              </li>
            </ul>
            <h3 class="font-semibold text-navy-800 dark:text-white mt-6 mb-3 text-sm">Follow Us</h3>
            <div class="flex flex-wrap gap-2">
              <a v-for="s in socials" :key="s.name" :href="s.href" target="_blank" rel="noopener" class="chip">{{ s.name }}</a>
            </div>
          </aside>
        </div>

        <div class="map">
          <iframe :src="mapSrc" title="Map to Golani SDA Church" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          <div class="map__bar">
            <p>{{ church.location }}</p>
            <a :href="directions" target="_blank" rel="noopener" class="btn-primary">Get directions</a>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQs -->
    <section class="section bg-gray-50 dark:bg-navy-950">
      <div class="container-custom max-w-3xl">
        <SectionTitle tag="FAQs" title="Frequently Asked Questions" />
        <div class="space-y-3">
          <div v-for="faq in faqs" :key="faq.id" class="card overflow-hidden">
            <button @click="toggle(faq.id)" class="w-full text-left px-6 py-4 flex items-center justify-between gap-4">
              <span class="font-medium text-navy-800 dark:text-white text-sm">{{ faq.question }}</span>
              <span :class="['text-gray-400 transition-transform duration-200 flex-shrink-0', openFaq === faq.id ? 'rotate-180' : '']"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            </button>
            <Transition name="fade-up">
              <div v-if="openFaq === faq.id" class="px-6 pb-4">
                <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{{ faq.answer }}</p>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { faqs } from '@/data/index.js'
import SectionTitle from '@/components/common/SectionTitle.vue'
import { church } from '@/constants/church.js'
import contactService from '@/services/contactService.js'

const openFaq = ref(null)
const sending = ref(false)
const sent = ref(false)
const error = ref(null)
const form = ref({ firstName: '', lastName: '', email: '', phone: '', subject: '', message: '', prayerRequest: false })

function toggle(id) { openFaq.value = openFaq.value === id ? null : id }

async function submitForm() {
  sending.value = true
  error.value = null
  try {
    await contactService.send({
      first_name:      form.value.firstName,
      last_name:       form.value.lastName,
      email:           form.value.email,
      phone:           form.value.phone,
      subject:         form.value.subject,
      message:         form.value.message,
      is_prayer_request: form.value.prayerRequest,
    })
    sent.value = true
    form.value = { firstName: '', lastName: '', email: '', phone: '', subject: '', message: '', prayerRequest: false }
    setTimeout(() => sent.value = false, 5000)
  } catch (err) {
    error.value = 'Failed to send message. Please try again.'
  } finally {
    sending.value = false
  }
}

const contactInfo = [
  { label: 'Location', icon: 'M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.900-7 11-7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', lines: [church.location] },
  { label: 'Postal address', icon: 'M3 6h18v12H3zM3 7l9 7 9-7', lines: [church.street, church.postal] },
  { label: 'Email', icon: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8', lines: [church.email], href: `mailto:${church.email}` },
  { label: 'Phone', icon: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z', lines: [church.phone], href: `tel:${church.phone.replace(/\s/g, '')}` },
  { label: 'Office hours', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', lines: ['Mon to Fri, 8:00 AM to 5:00 PM', 'Saturday, 8:00 AM to 2:00 PM'] },
]

const query = encodeURIComponent(church.mapQuery)
const mapSrc = `https://maps.google.com/maps?q=${query}&z=15&output=embed`
const directions = `https://www.google.com/maps/dir/?api=1&destination=${query}`

const handle = 'Golaniadventistchurch'
const socials = [
  { name: 'Facebook', href: `https://facebook.com/${handle}` },
  { name: 'Instagram', href: `https://instagram.com/${handle}` },
  { name: 'YouTube', href: `https://youtube.com/@${handle}` },
  { name: 'TikTok', href: `https://tiktok.com/@${handle}` },
]
</script>

<style scoped>
.info { display: grid; gap: .75rem; }
.info li { display: flex; gap: .875rem; padding: 1rem; border: 1px solid var(--color-border); border-radius: .875rem; background: var(--color-surface); }
.info__icon { flex: none; width: 2.5rem; height: 2.5rem; display: grid; place-items: center; border-radius: .625rem; background: rgb(234 179 8 / .14); color: #ca8a04; }
.info__icon svg { width: 1.25rem; height: 1.25rem; }
.info h3 { font-size: .8rem; color: var(--color-text-muted); }
.info p, .info a { display: block; font-size: .925rem; line-height: 1.55; color: var(--color-heading); overflow-wrap: anywhere; }
.info a:hover { text-decoration: underline; }
.chip { padding: .6rem 1rem; border: 1px solid var(--color-border); border-radius: 999px; font-size: .85rem; font-weight: 600; color: var(--color-heading); }
.chip:hover { border-color: #eab308; }
.map { margin-top: 2.5rem; overflow: hidden; border: 1px solid var(--color-border); border-radius: 1rem; background: var(--color-surface); }
.map iframe { display: block; width: 100%; height: clamp(260px, 50vw, 420px); border: 0; }
.map__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding: 1rem; color: var(--color-heading); }
</style>
