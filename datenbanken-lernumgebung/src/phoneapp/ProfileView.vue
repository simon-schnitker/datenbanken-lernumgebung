<script setup>
import { ref, onMounted, watch } from 'vue'
import { supabaseClient } from '@/lib/supabase'
import Button from '@/components/ui/button/Button.vue'
import { ArrowLeft, Loader2, UserCheck, UserPlus } from 'lucide-vue-next'

import { useOnboardingStore } from '@/stores/onboardingStore'

const props = defineProps({
  profileUserId: { type: [String, Number], required: true },
  showBackButton: { type: Boolean, default: false },
})

const emit = defineEmits(['back'])

const currentUserId = ref(null)
const user = ref(null)
const stats = ref({
  posts: 0,
  followers: 0,
  following: 0,
})
const isFollowing = ref(false)
const isLoading = ref(true)
const isTogglingFollow = ref(false)
const onboardingStore = useOnboardingStore()

const loadProfileData = async () => {
  isLoading.value = true
  try {
    const profileId = parseInt(props.profileUserId, 10)

    // Profil-Daten (Name, Bio) laden
    const { data: userData, error: userErr } = await supabaseClient
      .from('nutzer')
      .select('name, bio')
      .eq('id', profileId)
      .single()

    if (userErr) throw userErr
    user.value = userData

    // Anzahl Beiträge laden
    const { count: postsCount, error: postsErr } = await supabaseClient
      .from('beiträge')
      .select('*', { count: 'exact', head: true })
      .eq('nutzer_id', profileId)

    if (!postsErr) stats.value.posts = postsCount || 0

    // Anzahl Follower laden
    const { count: followerCount, error: followerErr } = await supabaseClient
      .from('follower')
      .select('*', { count: 'exact', head: true })
      .eq('gefolgter_id', profileId)

    if (!followerErr) stats.value.followers = followerCount || 0

    // Anzahl gefolgter Nutzer laden
    const { count: followingCount, error: followingErr } = await supabaseClient
      .from('follower')
      .select('*', { count: 'exact', head: true })
      .eq('folger_id', profileId)

    if (!followingErr) stats.value.following = followingCount || 0

    // Follow-Status prüfen (nur wenn wir ein fremdes Profil betrachten)
    if (currentUserId.value && currentUserId.value !== profileId) {
      const { data: followData, error: followErr } = await supabaseClient
        .from('follower')
        .select('folger_id')
        .eq('folger_id', currentUserId.value)
        .eq('gefolgter_id', profileId)
        .maybeSingle()

      if (!followErr) {
        isFollowing.value = !!followData
      }
    }
  } catch (err) {
    console.error('Error loading profile:', err)
  } finally {
    isLoading.value = false
  }
}

// Folgt oder entfolgt dem Profil des Nutzers.
const toggleFollow = async () => {
  if (!currentUserId.value || isTogglingFollow.value) return
  const profileId = parseInt(props.profileUserId, 10)
  if (currentUserId.value === profileId) return

  isTogglingFollow.value = true
  const originalIsFollowing = isFollowing.value

  // Optimistisches UI-Update
  isFollowing.value = !isFollowing.value
  stats.value.followers = isFollowing.value
    ? stats.value.followers + 1
    : Math.max(0, stats.value.followers - 1)

  // Im Onboarding-Store optimistisch tracken
  onboardingStore.trackFollow(isFollowing.value)

  try {
    if (originalIsFollowing) {
      // Entfolgen: Zeile löschen
      const { error } = await supabaseClient
        .from('follower')
        .delete()
        .eq('folger_id', currentUserId.value)
        .eq('gefolgter_id', profileId)

      if (error) throw error
    } else {
      // Folgen: Zeile einfügen
      const { error } = await supabaseClient.from('follower').insert({
        folger_id: currentUserId.value,
        gefolgter_id: profileId,
      })

      if (error) throw error
    }

    // Nach erfolgreichem Datenbank-Write synchronisieren
    await onboardingStore.checkProgress(currentUserId.value)
  } catch (err) {
    console.error('Error toggling follow:', err)
    // Rollback bei Fehler
    isFollowing.value = originalIsFollowing
    stats.value.followers = originalIsFollowing
      ? stats.value.followers + 1
      : Math.max(0, stats.value.followers - 1)
    onboardingStore.trackFollow(originalIsFollowing) // Rollback im Store
  } finally {
    isTogglingFollow.value = false
  }
}

// Initialisierung
onMounted(() => {
  const storedId = localStorage.getItem('userId')
  if (storedId) {
    currentUserId.value = parseInt(storedId, 10)
  }
  loadProfileData()
})

// Hilfsfunktionen
const getFirstInitial = (name) => {
  if (!name) return '?'
  return name.trim()[0].toUpperCase()
}

// Gibt einen konsistenten Farbverlauf basierend auf dem Namen zurück.
const getGradientByName = (name) => {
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
  <div class="h-full w-full flex flex-col bg-slate-50 min-w-0 overflow-hidden relative">
    <!-- Header -->
    <div class="p-2 bg-white border-b border-slate-100 flex items-center gap-2 shrink-0">
      <button
        v-if="showBackButton"
        @click="emit('back')"
        class="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-600 active:scale-90 transition-all cursor-pointer"
        title="Zurück"
      >
        <ArrowLeft class="w-5 h-5" />
      </button>
      <span class="font-bold text-slate-900 text-sm">
        {{ currentUserId !== parseInt(props.profileUserId) ? 'Profil ansehen' : 'Mein Profil' }}
      </span>
    </div>

    <!-- Ladezustand -->
    <div v-if="isLoading" class="flex-1 flex flex-col items-center justify-center p-6">
      <Loader2 class="w-8 h-8 text-slate-400 animate-spin" />
      <p class="text-xs text-slate-400 mt-2 font-medium">Profil wird geladen...</p>
    </div>

    <!-- Profil Details -->
    <div
      v-else
      class="flex-1 overflow-y-auto p-3 flex flex-col items-center min-h-0 min-w-0 w-full"
    >
      <!-- Profil-Header-Karte -->
      <div
        class="flex items-center gap-3 w-full bg-white p-3 rounded-2xl border border-slate-200 mb-3 shrink-0"
      >
        <!-- Avatar -->
        <div
          class="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0 bg-gradient-to-br"
          :class="getGradientByName(user?.name || '')"
        >
          {{ getFirstInitial(user?.name || '') }}
        </div>
        <!-- Name Details -->
        <div class="flex-1 min-w-0">
          <h3 class="font-bold text-slate-900 text-base truncate leading-tight">
            {{ user?.name || 'Unbekannt' }}
          </h3>
        </div>
      </div>

      <!-- Folgen / Entfolgen Button (nur bei Fremdprofilen) -->
      <div
        v-if="showBackButton && currentUserId !== parseInt(props.profileUserId)"
        class="w-full mb-3 shrink-0"
      >
        <!-- Bereits gefolgt (Entfolgen Button) -->
        <Button
          v-if="isFollowing"
          @click="toggleFollow"
          :disabled="isTogglingFollow"
          variant="outline"
          class="w-full rounded-xl py-2 h-10 font-bold border-slate-200 text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Loader2 v-if="isTogglingFollow" class="w-3.5 h-3.5 animate-spin" />
          <UserCheck v-else class="w-4 h-4" />
          <span>Entfolgen</span>
        </Button>

        <!-- Noch nicht gefolgt (Folgen Button) -->
        <Button
          v-else
          @click="toggleFollow"
          :disabled="isTogglingFollow"
          class="w-full rounded-xl py-2 h-10 font-bold bg-blue-600 hover:bg-blue-700 text-white active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Loader2 v-if="isTogglingFollow" class="w-3.5 h-3.5 animate-spin" />
          <UserPlus v-else class="w-4 h-4" />
          <span>Folgen</span>
        </Button>
      </div>

      <!-- Statistiken Dashboards -->
      <div class="grid grid-cols-3 gap-1 w-full mb-3 shrink-0">
        <!-- Beiträge -->
        <div
          class="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center"
        >
          <span class="text-base font-extrabold text-slate-800 leading-tight">
            {{ stats.posts }}
          </span>
          <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Beiträge
          </span>
        </div>

        <!-- Follower -->
        <div
          class="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center"
        >
          <span class="text-base font-extrabold text-slate-800 leading-tight">
            {{ stats.followers }}
          </span>
          <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Follower
          </span>
        </div>

        <!-- Gefolgt -->
        <div
          class="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center"
        >
          <span class="text-base font-extrabold text-slate-800 leading-tight">
            {{ stats.following }}
          </span>
          <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Folgt
          </span>
        </div>
      </div>

      <!-- Bio / Beschreibung -->
      <div class="w-full bg-white p-3 rounded-2xl border border-slate-200 flex flex-col gap-2">
        <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
          Über mich
        </span>
        <p
          class="text-xs text-slate-650 leading-relaxed font-semibold break-words whitespace-pre-wrap"
        >
          {{ user?.bio || 'Keine Beschreibung vorhanden.' }}
        </p>
      </div>
    </div>
  </div>
</template>
