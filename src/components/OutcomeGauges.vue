<template>
  <div class="card" v-if="milestoneResults.length">
    <h2>Probability of reaching target gestation</h2>
    <p class="context-line">
      PPROM at <strong>{{ romWeek }}w</strong>,
      currently <strong>{{ currentGestation }}w</strong>

    </p>

    <div class="gauges">
      <TransitionGroup name="gauge">
        <div
          v-for="m in milestoneResults"
          :key="m.target"
          class="gauge-row"
        >
          <div class="gauge-label">
            <span class="gauge-week">{{ m.target }}w</span>
          </div>

          <div class="gauge-track">
            <!-- 95% CI grey line -->
            <div
              v-if="m.ciLower != null"
              class="ci-line"
              :style="{
                left: pct(m.ciLower) + '%',
                width: pct(m.ciUpper - m.ciLower) + '%'
              }"
            ></div>
            <!-- Probability fill -->
            <div
              class="gauge-fill"
              :class="probTier(m.prob)"
              :style="{ width: pct(m.prob) + '%' }"
            ></div>
            <!-- Probability marker line -->
            <div
              class="gauge-marker"
              :style="{ left: pct(m.prob) + '%' }"
            ></div>
          </div>

          <div class="gauge-value" :class="probTier(m.prob)">
            {{ formatPct(m.prob) }}
          </div>

          <div class="gauge-ci-text">
            <template v-if="m.ciLower != null">
              95% CI: {{ formatPct(m.ciLower) }}–{{ formatPct(m.ciUpper) }}
            </template>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <p class="no-data-msg" v-if="!milestoneResults.length">
      No milestone data available for this combination.
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  results: { type: Array, required: true },
  romWeek: { type: Number, default: null },
  currentGestation: { type: Number, default: null }
})

const allMilestones = [
  { week: 24 },
  { week: 26 },
  { week: 28 },
  { week: 30 },
  { week: 32 },
  { week: 34 },
  { week: 36 }
]

const milestoneResults = computed(() => {
  if (!props.results.length) return []

  return allMilestones
    .filter(m => props.currentGestation == null || m.week > props.currentGestation)
    .map(m => {
      const row = props.results.find(r => r.target_gestation === m.week)
      return {
        target: m.week,
        prob: row ? row.conditional_probability : null,
        ciLower: row ? (row.ci_lower ?? null) : null,
        ciUpper: row ? (row.ci_upper ?? null) : null
      }
    })
    .filter(m => m.prob != null)
})

function pct(val) {
  if (val == null) return 0
  return Math.min(100, Math.max(0, val * 100))
}

function formatPct(val) {
  if (val == null) return '—'
  const rounded = Math.round(val * 100)
  if (rounded >= 100) return '99%'
  if (rounded <= 0) return '<1%'
  return rounded + '%'
}

function probTier(val) {
  if (val == null) return ''
  const p = val * 100
  if (p >= 50) return 'tier-high'
  if (p >= 25) return 'tier-mid'
  return 'tier-low'
}
</script>

<style scoped>
.context-line {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin-bottom: 1.25rem;
}

.n-label {
  font-size: 0.75rem;
  opacity: 0.7;
}

/* Gauge rows */
.gauges {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.gauge-row {
  display: grid;
  grid-template-columns: 110px 1fr 52px;
  grid-template-rows: auto auto;
  column-gap: 0.75rem;
  row-gap: 0.15rem;
  align-items: center;
}

.gauge-label {
  grid-column: 1;
  grid-row: 1;
  display: flex;
  flex-direction: column;
}

.gauge-week {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.2;
}

.gauge-track {
  grid-column: 2;
  grid-row: 1;
  position: relative;
  height: 28px;
  background: #f1f5f9;
  border-radius: 6px;
  overflow: hidden;
}

.ci-line {
  position: absolute;
  top: 50%;
  height: 6px;
  background: #000000;
  border-radius: 3px;
  z-index: 2;
  transform: translateY(-50%);
  transition: left 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94),
              width 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.gauge-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: 6px;
  overflow: hidden;
  transition: width 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94),
              background-color 0.4s ease;
}

.gauge-fill.tier-high { background: #4caf50; opacity: 0.8; }
.gauge-fill.tier-mid  { background: #ff9800; opacity: 0.8; }
.gauge-fill.tier-low  { background: #e53935; opacity: 0.8; }

.gauge-marker {
  position: absolute;
  top: -2px;
  width: 3px;
  height: 32px;
  background: var(--color-text);
  border-radius: 2px;
  transform: translateX(-1.5px);
  transition: left 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.gauge-value {
  grid-column: 3;
  grid-row: 1;
  font-size: 1.15rem;
  font-weight: 700;
  text-align: right;
  font-variant-numeric: tabular-nums;
  transition: color 0.4s ease;
}

.gauge-value.tier-high { color: #4caf50; }
.gauge-value.tier-mid  { color: #ff9800; }
.gauge-value.tier-low  { color: #e53935; }

.gauge-ci-text {
  grid-column: 2;
  grid-row: 2;
  font-size: 0.7rem;
  color: var(--color-muted);
  padding-left: 2px;
}

/* TransitionGroup animations */
.gauge-enter-active,
.gauge-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.gauge-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.gauge-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

.gauge-move {
  transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.no-data-msg {
  text-align: center;
  color: var(--color-muted);
  font-size: 0.85rem;
  padding: 1rem 0;
}

@media (max-width: 480px) {
  .gauge-row {
    grid-template-columns: 80px 1fr 44px;
    column-gap: 0.5rem;
  }

  .gauge-week {
    font-size: 0.95rem;
  }

  .gauge-value {
    font-size: 1rem;
  }

  .gauge-track {
    height: 22px;
  }

  .gauge-marker {
    height: 26px;
  }
}
</style>
