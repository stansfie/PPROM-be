<template>
  <div class="feedback-drawer">
    <button
      type="button"
      class="menu-button"
      :aria-expanded="isOpen"
      aria-controls="feedback-panel"
      @click="toggleDrawer"
    >
      <span class="sr-only">Open support and feedback panel</span>
      <span class="menu-bar"></span>
      <span class="menu-bar"></span>
      <span class="menu-bar"></span>
    </button>

    <button
      v-if="isOpen"
      type="button"
      class="drawer-backdrop"
      aria-label="Close support panel"
      @click="closeDrawer"
    ></button>

    <aside
      id="feedback-panel"
      class="drawer-panel"
      :class="{ open: isOpen }"
      aria-label="Support this project"
    >
      <div class="drawer-header">
        <h2>Support This Project</h2>
        <button type="button" class="close-button" @click="closeDrawer" aria-label="Close panel">x</button>
      </div>

      <p class="drawer-text">
        If this estimator is useful, share your name. You can optionally add your affiliation and email to be contacted about project updates and engagement.
      </p>

      <form class="drawer-form" @submit.prevent="submitFeedback">
        <label for="support-name">Name</label>
        <input
          id="support-name"
          v-model.trim="name"
          type="text"
          autocomplete="name"
          placeholder="Your name"
          required
        />

        <label for="support-affiliation">Affiliation</label>
        <input
          id="support-affiliation"
          v-model.trim="affiliation"
          type="text"
          placeholder="Hospital, university, or service"
        />

        <label for="support-email">Email (optional)</label>
        <input
          id="support-email"
          v-model.trim="email"
          type="email"
          autocomplete="email"
          placeholder="you@hospital.org"
        />

        <label for="support-feedback">Feedback (optional)</label>
        <textarea
          id="support-feedback"
          v-model.trim="feedback"
          rows="4"
          maxlength="500"
          placeholder="What would make this tool more useful?"
        ></textarea>

        <button type="submit" class="submit-button" :disabled="submitting">
          {{ submitting ? 'Saving...' : 'Submit' }}
        </button>
      </form>

      <div class="drawer-bottom">
        <section class="contact-card" aria-label="Project contact information">
          <h3>Project Contact</h3>
          <p class="contact-name">{{ projectContact.name }}</p>
          <p class="contact-role">{{ projectContact.role }}</p>
          <a class="contact-link" :href="`mailto:${projectContact.email}`">{{ projectContact.email }}</a>
        </section>

        <p v-if="statusMessage" class="status-message" :class="statusClass">{{ statusMessage }}</p>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const projectContact = {
  name: 'Dr Scott Stansfield',
  role: 'Neonatology Research Fellow',
  email: 'scott.stansfield@monashhealth.org'
}

const isOpen = ref(false)
const submitting = ref(false)
const name = ref('')
const affiliation = ref('')
const email = ref('')
const feedback = ref('')
const status = ref('idle')
const statusMessage = ref('')

const statusClass = computed(() => {
  if (status.value === 'success') return 'success'
  if (status.value === 'error') return 'error'
  return ''
})

function toggleDrawer() {
  isOpen.value = !isOpen.value
}

function closeDrawer() {
  isOpen.value = false
}

async function submitFeedback() {
  if (!name.value) {
    status.value = 'error'
    statusMessage.value = 'Please provide your name.'
    return
  }

  submitting.value = true
  status.value = 'idle'
  statusMessage.value = ''

  try {
    await postSignup({
      name: name.value,
      affiliation: affiliation.value,
      email: email.value,
      feedback: feedback.value
    })

    name.value = ''
    affiliation.value = ''
    email.value = ''
    feedback.value = ''
    status.value = 'success'
    statusMessage.value = 'Thanks. Your response was saved locally on this device.'
  } catch (err) {
    status.value = 'error'
    statusMessage.value = formatSubmitError(err)
  } finally {
    submitting.value = false
  }
}

async function postSignup(payload) {
  const url = import.meta.env.VITE_FEEDBACK_API_URL
  if (!url) {
    throw new Error('Feedback is not configured for this deployment.')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (response.ok) return

  let details = ''
  try {
    const body = await response.json()
    details = body?.error ? `: ${body.error}` : ''
  } catch {
    // ignore non-JSON
  }
  throw new Error(`Request failed (${response.status})${details}`)
}

function formatSubmitError(error) {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'Unable to save feedback right now.'
}
</script>

<style scoped>
.menu-button {
  position: fixed;
  top: 1rem;
  right: 1rem;
  width: 46px;
  height: 46px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  z-index: 120;
}

.menu-bar {
  width: 20px;
  height: 2px;
  border-radius: 2px;
  background: #0f172a;
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  border: 0;
  background: rgba(15, 23, 42, 0.34);
  z-index: 130;
}

.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: min(92vw, 360px);
  height: 100vh;
  background: var(--color-surface);
  border-left: 1px solid var(--color-border);
  box-shadow: -16px 0 40px rgba(15, 23, 42, 0.24);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  transform: translateX(102%);
  transition: transform 0.22s ease;
  z-index: 140;
}

.drawer-panel.open {
  transform: translateX(0);
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.drawer-header h2 {
  font-size: 1rem;
  margin: 0;
}

.close-button {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  width: 32px;
  height: 32px;
  background: #f8fafc;
  cursor: pointer;
}

.drawer-text {
  font-size: 0.86rem;
  color: var(--color-muted);
}

.drawer-form {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.drawer-bottom {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.contact-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 0.75rem;
  background: #f8fafc;
}

.contact-card h3 {
  font-size: 0.82rem;
  margin: 0 0 0.25rem 0;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.contact-name {
  font-size: 0.92rem;
  font-weight: 600;
  margin: 0;
}

.contact-role {
  font-size: 0.8rem;
  color: var(--color-muted);
  margin: 0.1rem 0 0.35rem 0;
}

.contact-link {
  font-size: 0.84rem;
  color: #0f4c5c;
  text-decoration: none;
}

.contact-link:hover {
  text-decoration: underline;
}

.drawer-form label {
  font-size: 0.82rem;
  font-weight: 600;
}

.drawer-form input,
.drawer-form textarea {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 0.56rem 0.62rem;
  font: inherit;
}

.submit-button {
  margin-top: 0.5rem;
  border: 0;
  border-radius: 8px;
  padding: 0.62rem 0.8rem;
  background: #0f4c5c;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.submit-button:disabled {
  opacity: 0.65;
  cursor: wait;
}

.status-message {
  font-size: 0.82rem;
}

.status-message.success {
  color: #166534;
}

.status-message.error {
  color: #b91c1c;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  border: 0;
  padding: 0;
  clip: rect(0 0 0 0);
  overflow: hidden;
}
</style>
