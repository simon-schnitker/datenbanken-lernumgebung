<template>
  <Drawer v-model:open="isOpen">
    <DrawerContent class="bg-white">
      <div class="mx-auto w-full max-w-6xl flex flex-col h-full min-h-0">
        <!-- Header -->
        <DrawerHeader class="border-b border-slate-100 pb-4 px-6 flex-shrink-0">
          <div class="flex items-center justify-between">
            <div>
              <DrawerTitle class="text-xl font-bold">Ergebnisse</DrawerTitle>
              <DrawerDescription class="text-sm text-slate-500 mt-1">
                <span v-if="results && results.length === 1">1 Zeile abgerufen</span>
                <span v-else>{{ results ? results.length : 0 }} Zeilen abgerufen</span>
              </DrawerDescription>
            </div>
            <!-- Close Button -->
            <DrawerClose as-child>
              <Button variant="outline" size="icon-sm" title="Schließen">
                <X />
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <!-- Content Area -->
        <div class="flex-1 overflow-y-auto p-6 min-h-0 bg-white">
          <div v-if="results && results.length > 0" class="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div class="overflow-x-auto w-full">
              <table class="w-full border-collapse text-left text-sm">
                <thead class="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th
                      v-for="col in columns"
                      :key="col"
                      class="px-4 py-3 font-semibold bg-slate-100 border-b border-slate-200 sticky top-0"
                    >
                      {{ col }}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(row, rowIndex) in results"
                    :key="rowIndex"
                    class="hover:bg-slate-50 transition-colors"
                  >
                    <td
                      v-for="col in columns"
                      :key="col + rowIndex"
                      class="px-4 py-3 align-middle font-mono text-xs text-slate-900"
                    >
                      {{ row[col] !== null && row[col] !== undefined ? row[col] : 'NULL' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center h-full text-slate-500 py-12">
            <div class="bg-slate-100 p-4 rounded-full mb-3 flex items-center justify-center">
              <PackageOpen class="w-8 h-8 text-slate-500" />
            </div>
            <p class="text-base font-medium">Keine Ergebnisse vorhanden</p>
            <p class="text-sm text-slate-400">Deine SQL-Abfrage ist syntaktisch korrekt! Die Datenbank hat den Befehl verstanden, aber es gibt in den Tabellen einfach keine Daten, die genau auf deine Anfrage passen.</p>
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
import { X, PackageOpen } from 'lucide-vue-next'

// Empfangen der Daten vom Editor (Eltern-Element)
const props = defineProps({
  results: {
    type: Array,
    default: () => null,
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
</script>
