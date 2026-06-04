<template>
  <div class="app-container">
    <div v-if="isDemoMode" class="demo-banner">Demonstration only</div>

    <FeedbackDrawer />

    <header class="app-header">
      <h1>PPROM Birth Estimator</h1>
      <p class="subtitle">Kaplan–Meier conditional survival estimates for preterm prelabour rupture of membranes</p>
    </header>

    <main v-if="!loading">
      <OutcomeGauges
        :results="results"
        :romWeek="romWeek"
        :currentGestation="currentGestation"
      />

      <CalculatorForm
        v-model:romWeek="romWeek"
        v-model:currentGestation="currentGestation"
        v-model:plurality="plurality"
        :romWeeks="romWeeks"
        :currentGestationOptions="currentGestationOptions"
      />
    </main>

    <div v-else-if="error" class="card error-card">
      <p>Failed to load data: {{ error }}</p>
    </div>

    <div v-else class="card">
      <p>Loading data…</p>
    </div>

    <footer>
      <p class="disclaimer">
        <strong>Research tool only.</strong> These estimates are derived from retrospective audit data
        and are not validated for clinical decision-making. Individual patient outcomes depend on
        factors not captured in this model. Always discuss management with the treating clinical team.
      </p>
      <p class="attribution">
        &copy; 2026 Dr Scott Stansfield, Monash Health. All rights reserved.
        Contact <a href="mailto:scott.stansfield@monashhealth.org">scott.stansfield@monashhealth.org</a> for permission.
      </p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useKMData } from './composables/useKMData.js'
import CalculatorForm from './components/CalculatorForm.vue'
import OutcomeGauges from './components/OutcomeGauges.vue'
import FeedbackDrawer from './components/FeedbackDrawer.vue'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const { loading, error, romWeeks, currentGestations, getResults } = useKMData()

const romWeek = ref(null)
const currentGestation = ref(null)
const plurality = ref('singleton')

const currentGestationOptions = computed(() =>
  currentGestations(romWeek.value, plurality.value)
)

const results = computed(() =>
  getResults(romWeek.value, currentGestation.value, plurality.value)
)

// Auto-select first ROM week once data loads
watch(romWeeks, (weeks) => {
  if (weeks.length && romWeek.value == null) {
    romWeek.value = weeks[0]
  }
}, { immediate: true })

// Reset current gestation when ROM week or plurality changes
watch([() => romWeek.value, () => plurality.value], () => {
  const options = currentGestationOptions.value
  if (options.length && !options.includes(currentGestation.value)) {
    currentGestation.value = options[0]
  }
})
</script>

<style scoped>
.subtitle {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin-top: 0.25rem;
}

.error-card {
  color: #b91c1c;
}

.disclaimer {
  font-size: 0.75rem;
  color: var(--color-muted);
  border-top: 1px solid var(--color-border);
  padding-top: 1rem;
  margin-top: 1.5rem;
  line-height: 1.5;
}

.attribution {
  font-size: 0.7rem;
  color: var(--color-muted);
  margin-top: 0.5rem;
  line-height: 1.5;
}

.attribution a {
  color: var(--color-muted);
}

.demo-banner {
  background: #b45309;
  color: #fff;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 0.45rem 1rem;
  position: sticky;
  top: 0;
  z-index: 100;
}
</style>
