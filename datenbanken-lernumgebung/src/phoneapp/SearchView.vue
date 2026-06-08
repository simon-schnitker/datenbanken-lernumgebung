<script setup lang="ts">
import { ref, watch } from 'vue'
import { Input } from '@/components/ui/input'
import { supabaseClient } from '@/lib/supabase'
import { Search, Users } from 'lucide-vue-next'
import Spinner from '@/components/ui/spinner/Spinner.vue'

const searchQuery = ref('')
const users = ref<any[]>([])
const isLoading = ref(false)
const errorMessage = ref('')

const emit = defineEmits(['open-profile'])

// Debounce-Timer
let debounceTimeout: any = null

// Führt die Suche in der Datenbank durch.
const performSearch = async (query: string) => {
  const trimmed = query.trim()
  if (!trimmed) {
    users.value = []
    isLoading.value = false
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const { data, error } = await supabaseClient
      .from('nutzer')
      .select('id, name')
      .ilike('name', `%${trimmed}%`)
      .order('name', { ascending: true })

    if (error) throw error
    users.value = data || []
  } catch (err: any) {
    console.error('Error searching users:', err)
    errorMessage.value = 'Fehler bei der Verbindung zur Datenbank.'
  } finally {
    isLoading.value = false
  }
}

// Watcher für die Suchanfrage mit 300ms Debounce zur Reduzierung von API-Aufrufen
watch(searchQuery, (newVal) => {
  if (debounceTimeout) clearTimeout(debounceTimeout)

  if (!newVal.trim()) {
    users.value = []
    isLoading.value = false
    return
  }

  isLoading.value = true

  debounceTimeout = setTimeout(() => {
    performSearch(newVal)
  }, 300)
})

// Gibt die erste Initiale eines Namens zurück.
const getFirstInitial = (name: string) => {
  if (!name) return '?'
  const trimmed = name.trim()
  return trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : '?'
}

// Gibt einen konsistenten Farbverlauf basierend auf dem Namen zurück.
const getGradientByName = (name: string) => {
  const gradients = [
    'from-pink-500 to-rose-500',
    'from-purple-500 to-indigo-500',
    'from-blue-500 to-cyan-500',
    'from-teal-500 to-emerald-500',
    'from-amber-500 to-orange-500',
    'from-fuchsia-500 to-purple-500',
  ]
  if (!name) return gradients[0]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % gradients.length
  return gradients[index]
}
</script>

<template>
  <div class="h-full w-full flex flex-col bg-slate-50">
    <!-- Header mit Titel und Searchbar -->
    <div class="p-4 bg-white border-b border-slate-100 flex flex-col gap-4">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Nutzer suchen</h2>
        <p class="text-xs text-slate-500">Durchsuche die Datenbank nach Nutzern.</p>
      </div>

      <!-- Suchleiste -->
      <div class="relative w-full">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
        />
        <Input
          v-model="searchQuery"
          type="text"
          placeholder="Name eingeben"
          class="pl-9 bg-slate-50 border-slate-200 focus:bg-white transition-all text-sm h-10 rounded-xl"
        />
      </div>
    </div>

    <!-- Inhaltsbereich -->
    <div class="flex-1 overflow-y-auto p-4 min-h-0">
      <!-- Loading Zustand -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-12 gap-2">
        <Spinner class="w-8 h-8 text-slate-400" />
        <p class="text-xs text-slate-400 font-medium">Suche nach Nutzern...</p>
      </div>

      <!-- Fehler-Zustand -->
      <div
        v-else-if="errorMessage"
        class="flex flex-col items-center justify-center py-12 text-center text-rose-500"
      >
        <p class="text-sm font-medium">{{ errorMessage }}</p>
      </div>

      <!-- Ergebnisse -->
      <div v-else-if="users.length > 0" class="flex flex-col gap-2.5">
        <div
          v-for="user in users"
          :key="user.id"
          @click="emit('open-profile', user.id)"
          class="flex items-center gap-3.5 p-3 bg-white rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all duration-300 cursor-pointer"
        >
          <!-- Initiale Avatar Kreis -->
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-md shrink-0 bg-gradient-to-br"
            :class="getGradientByName(user.name || '')"
          >
            {{ getFirstInitial(user.name) }}
          </div>

          <!-- Name -->
          <div class="flex-1 min-w-0">
            <h4 class="font-semibold text-slate-800 text-sm truncate">
              {{ user.name || 'Unbekannt' }}
            </h4>
          </div>
        </div>
      </div>

      <!-- Leere Eingabe Zustand -->
      <div
        v-else-if="!searchQuery"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
          <Users class="w-5.5 h-5.5 text-slate-400" />
        </div>
        <h3 class="font-semibold text-slate-700 text-sm">Suche starten</h3>
        <p class="text-xs text-slate-400 mt-1 max-w-[200px]">
          Tippe einen Namen ein, um zu suchen.
        </p>
      </div>

      <!-- Keine Ergebnisse gefunden -->
      <div v-else class="flex flex-col items-center justify-center py-16 text-center">
        <div class="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center mb-3">
          <Search class="w-5.5 h-5.5 text-rose-400" />
        </div>
        <h3 class="font-semibold text-slate-700 text-sm">Keine Nutzer gefunden</h3>
        <p class="text-xs text-slate-400 mt-1 max-w-[200px]">
          Für "{{ searchQuery }}" konnten keine Nutzer gefunden werden.
        </p>
      </div>
    </div>
  </div>
</template>
