<template>
  <!-- Bottom Sheet aus dem Package: Vue Spring Bottom Sheet -->
  <BottomSheet
    ref="bottomSheet"
    class="my-custom-sheet"
    :blocking="false"
    :expand-on-content-drag="false"
    :can-backdrop-close="true"
    :can-swipe-close="false"
    :initial-snap-point="1"
    :snap-points="['10vh', '70vh', '95vh']"
  >
    <!-- Header -->
    <template #header>
      <div class="header-content">
        <span class="font-bold text-gray-800">Ergebnisse</span>
        <span class="text-xs text-gray-500">{{ results.length }} Zeilen</span>
      </div>
    </template>

    <!-- Tabelle -->
    <div class="table-wrapper">
      <table class="results-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, rowIndex) in results" :key="rowIndex">
            <td v-for="col in columns" :key="col + rowIndex">
              {{ row[col] }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </BottomSheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import BottomSheet from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/dist/style.css'

// Empfangen der Daten vom Editor (Eltern-Element)
const props = defineProps({
  results: {
    type: Array,
    default: () => [],
  },
})

const bottomSheet = ref(null)

// Lauschen: Sobald neue Ergebnisse da sind, wird das Bottom Sheet geöffnet.
watch(
  () => props.results,
  (newData) => {
    if (newData && newData.length > 0) {
      bottomSheet.value?.open()
    } else {
      bottomSheet.value?.close()
    }
  },
  { deep: true },
)

// Spaltennamen ermitteln
const columns = computed(() => {
  if (props.results && props.results.length > 0) {
    return Object.keys(props.results[0])
  }
  return []
})
</script>

<style scoped>
/* Bottom Sheet Header */
.header-content {
  display: flex;
  flex-direction: column;
  align-items: left;
  height: 50px;
  cursor: pointer;
}

/* Tabellen-Container */
.table-wrapper {
  overflow-y: auto;
  border-radius: 12px;
}

/* Tabelle */
.results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  text-align: left;
}

.results-table th {
  background-color: #f1f5f9;
  color: #334155;
  font-weight: 600;
  padding: 12px 16px;
  position: sticky; /* Hält die Überschriften beim Scrollen oben */
  top: 0;
  border-bottom: 2px solid #cbd5e1;
}

.results-table td {
  padding: 12px 16px;
  color: #475569;
}

.results-table tbody tr:hover {
  background-color: #f8fafc;
}
</style>

<!-- Globales Style für das Bottom Sheet, um bestimmte Werte zu überschreiben (siehe Doku von Vue Spring Bottom Sheet) -->
<style>
:root {
  --vsbs-max-width: calc(100vw - 10vw);
  --vsbs-border-radius: 20px;
}
</style>
