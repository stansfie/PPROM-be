<template>
  <div class="card" v-if="results.length">
    <h2>Conditional Probabilities</h2>
    <p class="table-subtitle">
      Probability of remaining pregnant to target GA, given PPROM at {{ romWeek }}w
      and currently {{ currentGestation }}w gestation

    </p>
    <table class="results-table">
      <thead>
        <tr>
          <th>Target GA</th>
          <th>Probability</th>
          <th>95% CI</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in results" :key="row.target_gestation"
            :class="{ 'milestone-row': milestones.includes(row.target_gestation) }">
          <td>
            {{ row.target_gestation }}w
            <span v-if="milestoneLabels[row.target_gestation]" class="milestone-label">
              {{ milestoneLabels[row.target_gestation] }}
            </span>
          </td>
          <td :class="probClass(row.conditional_probability)">
            {{ formatPct(row.conditional_probability) }}
          </td>
          <td class="ci-cell">
            <template v-if="row.ci_lower != null">
              {{ formatPct(row.ci_lower) }}–{{ formatPct(row.ci_upper) }}
            </template>
            <template v-else>—</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  results: { type: Array, required: true },
  romWeek: { type: Number, default: null },
  currentGestation: { type: Number, default: null }
})

const milestones = [26, 28, 32, 34]
const milestoneLabels = {
  26: '(micro preterm)',
  28: '(extreme preterm)',
  32: '(very preterm)',
  34: '(late preterm)'
}

function formatPct(val) {
  if (val == null) return '—'
  const rounded = Math.round(val * 100)
  if (rounded >= 100) return '99%'
  if (rounded <= 0) return '<1%'
  return rounded + '%'
}

function probClass(val) {
  if (val == null) return ''
  const pct = val * 100
  if (pct >= 50) return 'prob-high'
  if (pct >= 25) return 'prob-mid'
  return 'prob-low'
}
</script>

<style scoped>
.table-subtitle {
  font-size: 0.8rem;
  color: var(--color-muted);
  margin-bottom: 0.75rem;
}

.milestone-label {
  font-size: 0.7rem;
  color: var(--color-muted);
  font-style: italic;
}

.ci-cell {
  font-size: 0.8rem;
  color: var(--color-muted);
}
</style>
