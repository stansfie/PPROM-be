import { ref, computed } from 'vue'
import rawData from '../data/km_conditional_probabilities.js'

const conditionalData = ref(rawData)
const loading = ref(false)
const error = ref(null)

export function useKMData() {
  const romWeeks = computed(() => {
    const weeks = [...new Set(conditionalData.value.map(d => d.rom_week))]
    return weeks.sort((a, b) => a - b)
  })

  const pluralities = computed(() => {
    return [...new Set(conditionalData.value.map(d => d.plurality))]
  })

  function currentGestations(romWeek, plurality) {
    if (!romWeek) return []
    const weeks = conditionalData.value
      .filter(d => d.rom_week === romWeek && d.plurality === plurality)
      .map(d => d.current_gestation)
    return [...new Set(weeks)].sort((a, b) => a - b)
  }

  function getResults(romWeek, currentGestation, plurality) {
    if (!romWeek || currentGestation == null) return []
    return conditionalData.value
      .filter(d =>
        d.rom_week === romWeek &&
        d.current_gestation === currentGestation &&
        d.plurality === plurality
      )
      .sort((a, b) => a.target_gestation - b.target_gestation)
  }

  return {
    loading,
    error,
    romWeeks,
    pluralities,
    currentGestations,
    getResults
  }
}
