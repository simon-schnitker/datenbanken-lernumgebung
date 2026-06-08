<template>
  <Drawer v-model:open="isOpen">
    <DrawerContent class="bg-white">
      <div class="mx-auto w-full max-w-7xl flex flex-col h-full min-h-0">
        <!-- Header -->
        <DrawerHeader class="border-b border-slate-200 pb-6 px-6 flex-shrink-0">
          <div class="flex items-start justify-between gap-4">
            <div class="flex-grow min-w-0">
              <DrawerTitle class="text-xl font-bold">Ergebnismenge</DrawerTitle>
              <DrawerDescription class="text-sm text-slate-500 mt-1">
                <span v-if="results && results.length === 1">1 Zeile abgerufen</span>
                <span v-else>{{ results ? results.length : 0 }} Zeilen abgerufen</span>
              </DrawerDescription>
              <div
                class="mt-4 flex items-start gap-5 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 max-w-5xl overflow-hidden w-fit"
              >
                <span
                  class="text-sm mt-0.5 text-emerald-400 font-bold font-mono shrink-0 select-none"
                >
                  <CodeXml class="w-4 h-4" />
                </span>
                <code
                  class="text-sm font-mono text-emerald-900 tracking-wide whitespace-pre-wrap break-all pr-1 select-all"
                >
                  {{ sql }}
                </code>
              </div>
            </div>
            <!-- Close Button -->
            <DrawerClose as-child>
              <Button variant="outline" size="icon-sm" title="Schließen" class="shrink-0">
                <X />
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <!-- Content Area -->
        <div class="flex-1 overflow-y-auto p-6 min-h-0 bg-white">
          <div
            v-if="results && results.length > 0"
            class="border border-slate-200 rounded-xl overflow-hidden bg-white"
          >
            <div class="overflow-x-auto w-full">
              <table class="w-full border-collapse text-left">
                <thead class="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th
                      v-for="col in columns"
                      :key="col"
                      class="px-4 py-3 font-bold text-[14px] bg-slate-200 border-b border-slate-200 sticky top-0"
                    >
                      {{ col }}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(row, rowIndex) in results"
                    :key="rowIndex"
                    class="hover:bg-slate-100 transition-colors"
                  >
                    <td
                      v-for="col in columns"
                      :key="col + rowIndex"
                      class="px-4 py-3 align-middle text-[13px] text-slate-900"
                    >
                      {{ formatValue(row[col]) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center h-full py-12">
            <div class="bg-slate-100 p-4 rounded-full mb-3 flex items-center justify-center">
              <PackageOpen class="w-8 h-8 text-slate-700" />
            </div>
            <p class="text-base font-medium text-slate-800">Keine Ergebnisse vorhanden</p>
            <p class="text-sm text-slate-500 max-w-2xl text-center mt-1">
              Deine SQL-Abfrage ist syntaktisch korrekt! Die Datenbank hat den Befehl verstanden,
              aber es gibt in den Tabellen einfach keine Daten, die genau auf deine Anfrage passen.
            </p>
          </div>
        </div>
      </div>
    </DrawerContent>
  </Drawer>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Button } from './ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from './ui/drawer'
import { X, PackageOpen, CodeXml } from 'lucide-vue-next'

// Empfangen der Daten vom Editor (Eltern-Element)
const props = defineProps({
  results: {
    type: Array,
    default: () => null,
  },
  sql: {
    type: String,
    default: '',
  },
})

const isOpen = ref(false)

// Lauschen: Sobald neue Ergebnisse da sind, wird der Drawer geöffnet.
watch(
  () => props.results,
  (newData) => {
    if (newData) {
      isOpen.value = true
    } else {
      isOpen.value = false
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

// Formatierungsfunktion für die Zellenwerte.
const formatValue = (value) => {
  if (value === null || value === undefined) return 'NULL'

  // Prüfen, ob der Text ein Timestamp ist
  // Regex für ISO 8601 oder Standard-Timestamp Formate (YYYY-MM-DD HH:mm...)
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2})/
  if (isoDateRegex.test(value)) {
    const date = new Date(value)
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    }
  }

  return value
}
</script>
