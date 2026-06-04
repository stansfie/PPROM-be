<template>
  <div class="card">
    <h2>Patient Parameters</h2>

    <div class="slider-group">
      <div class="slider-header">
        <label for="current-ga">Current gestation</label>
        <span class="slider-value">{{ currentGestation != null ? currentGestation + ' weeks' : '—' }}</span>
      </div>
      <input
        id="current-ga"
        type="range"
        class="slider"
        :min="currentMin"
        :max="currentMax"
        :value="currentGestation ?? currentMin"
        :disabled="!romWeek"
        :step="1"
        @input="$emit('update:currentGestation', Number($event.target.value))"
      />
      <div class="slider-ticks">
        <span v-for="w in currentGestationRange" :key="w"
          :style="{ left: tickPos(w, currentMin, currentMax) + '%' }"
          class="tick-label"
        >{{ w }}</span>
      </div>
    </div>

    <div class="dropdown-row">
      <div class="form-group">
        <label for="rom-week">GA at PPROM</label>
        <select id="rom-week" :value="romWeek" @change="$emit('update:romWeek', Number($event.target.value))">
          <option disabled :value="null">Select…</option>
          <option v-for="w in romWeeks" :key="w" :value="w">{{ w }} weeks</option>
        </select>
      </div>
      <div class="form-group">
        <label for="plurality">Plurality</label>
        <select id="plurality" :value="plurality" @change="$emit('update:plurality', $event.target.value)">
          <option value="singleton">Singleton</option>
          <option value="multiple">Multiple</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  romWeek: { type: Number, default: null },
  currentGestation: { type: Number, default: null },
  plurality: { type: String, default: 'singleton' },
  romWeeks: { type: Array, required: true },
  currentGestationOptions: { type: Array, required: true }
})

defineEmits(['update:romWeek', 'update:currentGestation', 'update:plurality'])

const currentMin = computed(() => props.currentGestationOptions.length ? props.currentGestationOptions[0] : (props.romWeek ?? 18))
const currentMax = computed(() => props.currentGestationOptions.length ? props.currentGestationOptions[props.currentGestationOptions.length - 1] : 37)

const currentGestationRange = computed(() => {
  const vals = []
  for (let i = currentMin.value; i <= currentMax.value; i++) vals.push(i)
  return vals
})

function tickPos(val, min, max) {
  if (max === min) return 0
  return ((val - min) / (max - min)) * 100
}
</script>

<style scoped>
.slider-group {
  margin-bottom: 1.25rem;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.35rem;
}

.slider-header label {
  font-size: 0.85rem;
  font-weight: 500;
}

.slider-value {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-primary);
  font-variant-numeric: tabular-nums;
}

.slider {
  width: 100%;
  height: 28px;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  outline: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.slider::-webkit-slider-runnable-track {
  height: 8px;
  background: var(--color-border);
  border-radius: 4px;
  margin: 0 14px; /* inset track to match thumb center range */
}

.slider::-moz-range-track {
  height: 8px;
  background: var(--color-border);
  border-radius: 4px;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--color-primary);
  border: 3px solid var(--color-surface);
  box-shadow: 0 1px 4px rgba(0,0,0,0.25);
  cursor: pointer;
  margin-top: -10px; /* vertically center: -(thumb-height - track-height)/2 */
}

.slider::-moz-range-thumb {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--color-primary);
  border: 3px solid var(--color-surface);
  box-shadow: 0 1px 4px rgba(0,0,0,0.25);
  cursor: pointer;
}

.slider:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.slider-ticks {
  position: relative;
  height: 1.2rem;
  margin-top: 0.15rem;
  margin-left: 28px;
  margin-right: 28px;
}

.tick-label {
  position: absolute;
  transform: translateX(-50%);
  font-size: 0.65rem;
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
}

.dropdown-row {
  display: flex;
  gap: 1rem;
}

.dropdown-row .form-group {
  flex: 1;
}

.dropdown-row label {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.dropdown-row select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 1rem;
  background: var(--color-surface);
  appearance: auto;
}
</style>
