<template>
  <div class="card" v-if="chartData">
    <h2>Survival Curve</h2>
    <div class="chart-container">
      <Line :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  Filler,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(LineElement, PointElement, Filler, LinearScale, CategoryScale, Tooltip, Legend)

const props = defineProps({
  results: { type: Array, required: true },
  currentGestation: { type: Number, default: null }
})

const milestoneWeeks = [24, 26, 28, 32, 34]

const chartData = computed(() => {
  if (!props.results.length) return null

  const labels = props.results.map(r => r.target_gestation + 'w')
  const probabilities = props.results.map(r => r.conditional_probability != null ? Math.round(r.conditional_probability * 100) : null)
  const ciLower = props.results.map(r => r.ci_lower != null ? Math.round(r.ci_lower * 100) : null)
  const ciUpper = props.results.map(r => r.ci_upper != null ? Math.round(r.ci_upper * 100) : null)

  return {
    labels,
    datasets: [
      {
        label: 'Upper 95% CI',
        data: ciUpper,
        borderColor: 'transparent',
        backgroundColor: 'rgba(59, 130, 246, 0.12)',
        fill: '+1',
        pointRadius: 0,
        pointHitRadius: 0
      },
      {
        label: 'Probability (%)',
        data: probabilities,
        borderColor: '#2563eb',
        backgroundColor: '#2563eb',
        borderWidth: 2,
        pointRadius: 4,
        pointHitRadius: 20,
        tension: 0,
        fill: false
      },
      {
        label: 'Lower 95% CI',
        data: ciLower,
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        fill: false,
        pointRadius: 0,
        pointHitRadius: 0
      }
    ]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        title: (items) => `Target: ${items[0].label}`,
        label: (ctx) => {
          if (ctx.datasetIndex === 1) {
            const row = props.results[ctx.dataIndex]
            if (!row) return ''
            const lines = [`Probability: ${ctx.parsed.y}%`]
            if (row.ci_lower != null) {
              lines.push(`95% CI: ${Math.round(row.ci_lower * 100)}–${Math.round(row.ci_upper * 100)}%`)
            }
            return lines
          }
          return null
        },
        filter: (item) => item.datasetIndex === 1
      }
    }
  },
  scales: {
    x: {
      title: { display: true, text: 'Target gestational age' },
      grid: {
        color: (ctx) => {
          const label = ctx.tick?.label
          if (!label) return 'rgba(0,0,0,0.05)'
          const week = parseInt(label)
          return milestoneWeeks.includes(week) ? 'rgba(37, 99, 235, 0.25)' : 'rgba(0,0,0,0.05)'
        }
      }
    },
    y: {
      min: 0,
      max: 100,
      title: { display: true, text: 'Probability (%)' },
      ticks: {
        callback: (val) => val + '%'
      }
    }
  }
}))
</script>

<style scoped>
.chart-container {
  position: relative;
  height: 300px;
  width: 100%;
}
</style>
