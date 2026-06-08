<script setup>
import { ref, onMounted } from 'vue'
import PhoneShell from '@/phoneapp/PhoneShell.vue'
import HomeView from '@/phoneapp/HomeView.vue'
import SearchView from '@/phoneapp/SearchView.vue'
import ProfileView from '@/phoneapp/ProfileView.vue'
import CreateProfileView from '@/phoneapp/CreateProfileView.vue'
import { Home, Search, User, MessageCircle, Loader2 } from 'lucide-vue-next'
import { supabaseClient } from '@/lib/supabase'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import Button from '@/components/ui/button/Button.vue'
import Spinner from '@/components/ui/spinner/Spinner.vue'
import { useOnboardingStore } from '@/stores/onboardingStore'
import OnboardingTasks from '@/components/OnboardingTasks.vue'

const userId = ref(null)
const currentTab = ref('home')
const inspectedUserId = ref(null)
const onboardingStore = useOnboardingStore()

onMounted(async () => {
  //localStorage.clear() // Zum Testen
  userId.value = localStorage.getItem('userId')
  if (userId.value) {
    await onboardingStore.checkProgress(parseInt(userId.value, 10))
  }
})

const handleOpenProfile = (id) => {
  inspectedUserId.value = id
}

const handleProfileCreated = async (newUserId) => {
  localStorage.setItem('userId', newUserId)
  userId.value = newUserId
  currentTab.value = 'home'
  await onboardingStore.checkProgress(newUserId)
}

// Kommentar Bottom-Sheet Zustand
const isCommentsOpen = ref(false)
const activePost = ref(null)
const comments = ref([])
const newCommentText = ref('')
const isCommentsLoading = ref(false)

// Öffnet das Kommentar Bottom-Sheet und lädt die Kommentare
const openComments = async (post) => {
  activePost.value = post
  isCommentsOpen.value = true
  await loadComments(post.id)
}

// Lädt alle Kommentare für einen bestimmten Beitrag (neuste oben)
const loadComments = async (postId) => {
  isCommentsLoading.value = true
  try {
    const { data, error } = await supabaseClient
      .from('kommentare')
      .select(
        `
        id,
        inhalt,
        erstellt_am,
        nutzer:nutzer_id (
          name
        )
      `,
      )
      .eq('beitrag_id', postId)
      .order('erstellt_am', { ascending: false })

    if (error) throw error
    comments.value = data || []
  } catch (err) {
    console.error('Error loading comments:', err)
  } finally {
    isCommentsLoading.value = false
  }
}

// Neuen Kommentar senden und lokal einfügen
const submitComment = async () => {
  const text = newCommentText.value.trim()
  if (!text || !activePost.value || !userId.value) return

  const isOtherPersonsPost = activePost.value.nutzer_id !== userId.value
  if (isOtherPersonsPost) {
    onboardingStore.trackComment(activePost.value.nutzer_id)
  }

  try {
    const { data, error } = await supabaseClient.from('kommentare').insert({
      beitrag_id: activePost.value.id,
      nutzer_id: userId.value,
      inhalt: text,
    }).select(`
        id,
        inhalt,
        erstellt_am,
        nutzer:nutzer_id (
          name
        )
      `)

    if (error) throw error

    if (data && data.length > 0) {
      comments.value.unshift(data[0])

      // Kommentar-Zähler des Beitrags lokal in der HomeView-Referenz erhöhen
      activePost.value.kommentare = activePost.value.kommentare || [{ count: 0 }]
      if (activePost.value.kommentare[0]) {
        activePost.value.kommentare[0].count++
      } else {
        activePost.value.kommentare[0] = { count: 1 }
      }
    }
    newCommentText.value = ''

    // Nach erfolgreichem Datenbank-Write synchronisieren
    await onboardingStore.checkProgress(userId.value)
  } catch (err) {
    console.error('Error submitting comment:', err)
  }
}

// Beitrag erstellen Zustand
const isCreatePostOpen = ref(false)
const newPostText = ref('')
const isPosting = ref(false)
const homeViewRef = ref(null)

// Öffnet das Beitrag-Erstellen Bottom-Sheet
const openCreatePost = () => {
  isCreatePostOpen.value = true
}

// Neuen Beitrag in Supabase erstellen und lokal im Feed einfügen
const createPost = async () => {
  const text = newPostText.value.trim()
  if (!text || !userId.value) return

  isPosting.value = true
  onboardingStore.trackPost() // Optimistisch tracken

  try {
    // Beitrag in Tabelle 'beiträge' einfügen
    const { data: postData, error: postErr } = await supabaseClient.from('beiträge').insert({
      nutzer_id: userId.value,
      inhalt: text,
    })

    if (postErr) throw postErr

    // Im HomeView-Feed ganz oben einfügen
    if (homeViewRef.value) {
      await homeViewRef.value.loadPosts() // Einfach neu laden, damit die Sortierung stimmt und alle Daten korrekt sind
    }

    // Textfeld zurücksetzen und Bottom-Sheet schließen
    newPostText.value = ''
    isCreatePostOpen.value = false

    // Nach erfolgreichem Datenbank-Write synchronisieren
    await onboardingStore.checkProgress(userId.value)
  } catch (err) {
    console.error('Error creating post:', err)
  } finally {
    isPosting.value = false
  }
}

// Hilfsfunktionen für Comment-Avatare und Datum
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

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div
    class="w-full h-full flex flex-col lg:flex-row items-center justify-center gap-8 p-4 lg:p-6 box-border max-w-6xl mx-auto min-h-0 overflow-y-auto lg:overflow-hidden"
  >
    <!-- Smartphone-Shell Wrapper -->
    <div
      class="flex-1 min-h-0 h-full flex justify-center lg:justify-end items-center max-h-[80vh] lg:max-h-full p-4 lg:p-6"
    >
      <PhoneShell>
        <!-- Fremdes Benutzerprofil ansehen (überlagert das Tab-Layout) -->
        <ProfileView
          v-if="inspectedUserId"
          :profile-user-id="inspectedUserId"
          :show-back-button="true"
          @back="inspectedUserId = null"
        />

        <div
          v-else-if="userId"
          class="h-full w-full flex flex-col min-w-0 overflow-hidden relative"
        >
          <!-- Hauptinhalt (aktiver Tab) -->
          <div class="flex-1 min-h-0 min-w-0 w-full relative">
            <div class="absolute inset-0">
              <HomeView
                v-if="currentTab === 'home'"
                ref="homeViewRef"
                @open-comments="openComments"
                @open-create-post="openCreatePost"
                @open-profile="handleOpenProfile"
              />
              <SearchView v-else-if="currentTab === 'search'" @open-profile="handleOpenProfile" />
              <ProfileView
                v-else-if="currentTab === 'profile'"
                :profile-user-id="userId"
                :show-back-button="false"
              />
            </div>
          </div>

          <!-- Bottom Navigation Bar -->
          <div
            class="h-16 border-t border-slate-100 bg-white flex justify-around items-center shrink-0 px-4 pb-2"
          >
            <!-- Feed Tab -->
            <button
              @click="currentTab = 'home'"
              class="flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors outline-none select-none"
              :class="
                currentTab === 'home' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              "
            >
              <Home class="w-5 h-5" :class="{ 'fill-blue-100/30': currentTab === 'home' }" />
              <span>Feed</span>
            </button>

            <!-- Suche Tab -->
            <button
              @click="currentTab = 'search'"
              class="flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors outline-none select-none"
              :class="
                currentTab === 'search' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              "
            >
              <Search class="w-5 h-5" />
              <span>Suche</span>
            </button>

            <!-- Profil Tab -->
            <button
              @click="currentTab = 'profile'"
              class="flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors outline-none select-none"
              :class="
                currentTab === 'profile' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              "
            >
              <User class="w-5 h-5" :class="{ 'fill-blue-100/30': currentTab === 'profile' }" />
              <span>Profil</span>
            </button>
          </div>

          <!-- Bottom Sheet für Kommentare (Muss hier platziert werden, damit der BottomSheet über der Navbar liegt) -->
          <Transition name="fade">
            <div
              v-if="isCommentsOpen"
              class="absolute inset-0 bg-black/50 z-40"
              @click="isCommentsOpen = false"
            ></div>
          </Transition>

          <Transition name="slide">
            <div
              v-if="isCommentsOpen"
              class="absolute bottom-0 left-0 right-0 h-[80%] bg-white rounded-t-[2rem] shadow-2xl flex flex-col z-50 overflow-hidden"
            >
              <!-- Drag Handle -->
              <div class="w-12 h-1.5 bg-slate-400 rounded-full mx-auto my-3 shrink-0"></div>

              <!-- Header -->
              <div
                class="px-3 pb-3 border-b border-slate-100 flex justify-between items-center shrink-0"
              >
                <div>
                  <h3 class="font-bold text-slate-900 text-sm">Kommentare</h3>
                  <p class="text-[10px] text-slate-550 mt-0.5">
                    Zum Beitrag von {{ activePost?.nutzer?.name }}
                  </p>
                </div>
                <button
                  @click="isCommentsOpen = false"
                  class="text-[10px] font-bold text-slate-550 hover:text-slate-700 bg-slate-150 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
                >
                  Schließen
                </button>
              </div>

              <!-- Kommentarliste (scrollbar) -->
              <div class="flex-1 overflow-y-auto p-3 flex flex-col gap-3 min-h-0">
                <div
                  v-if="isCommentsLoading"
                  class="flex flex-col items-center justify-center py-12 gap-2"
                >
                  <Spinner class="w-6 h-6 text-slate-400" />
                  <p class="text-[10px] text-slate-400 font-medium">Lade Kommentare...</p>
                </div>

                <div v-else-if="comments.length > 0" class="flex flex-col gap-1.5">
                  <div
                    v-for="comment in comments"
                    :key="comment.id"
                    class="flex gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <!-- Kleiner Avatar -->
                    <div
                      class="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[10px] shrink-0 bg-gradient-to-br"
                      :class="getGradientByName(comment.nutzer?.name || '')"
                    >
                      {{ getFirstInitial(comment.nutzer?.name || '?') }}
                    </div>

                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="font-bold text-xs text-slate-800 truncate">{{
                          comment.nutzer?.name || 'Unbekannt'
                        }}</span>
                        <span class="text-[8px] text-slate-350 ml-auto font-medium shrink-0">{{
                          formatDate(comment.erstellt_am)
                        }}</span>
                      </div>
                      <p class="text-xs text-slate-650 mt-1 break-words">
                        {{ comment.inhalt }}
                      </p>
                    </div>
                  </div>
                </div>

                <div v-else class="flex flex-col items-center justify-center py-16 text-center">
                  <MessageCircle class="w-8 h-8 text-slate-300 mb-2" />
                  <p class="text-xs text-slate-400 font-semibold">Keine Kommentare</p>
                  <p class="text-[10px] text-slate-350 mt-0.5 max-w-[200px]">
                    Schreibe den ersten Kommentar zu diesem Beitrag.
                  </p>
                </div>
              </div>

              <!-- Kommentar-Eingabebereich -->
              <div class="p-3 border-t border-slate-100 bg-white shrink-0 flex items-center gap-2">
                <Input
                  v-model="newCommentText"
                  type="text"
                  placeholder="Kommentar schreiben..."
                  class="flex-1 bg-slate-50 border-slate-200 focus:bg-white text-xs h-9 rounded-xl pr-3"
                  @keyup.enter="submitComment"
                />
                <Button
                  @click="submitComment"
                  :disabled="!newCommentText.trim()"
                  class="rounded-xl font-bold h-9 px-3.5 text-[10px] cursor-pointer"
                >
                  Senden
                </Button>
              </div>
            </div>
          </Transition>

          <!-- Bottom Sheet zum Erstellen eines Beitrags -->
          <Transition name="fade">
            <div
              v-if="isCreatePostOpen"
              class="absolute inset-0 bg-black/50 z-40"
              @click="isCreatePostOpen = false"
            ></div>
          </Transition>

          <Transition name="slide">
            <div
              v-if="isCreatePostOpen"
              class="absolute bottom-0 left-0 right-0 h-[60%] bg-white rounded-t-[2rem] shadow-2xl flex flex-col z-50 overflow-hidden"
            >
              <!-- Drag Handle -->
              <div class="w-12 h-1.5 bg-slate-400 rounded-full mx-auto my-3 shrink-0"></div>

              <!-- Header -->
              <div
                class="px-4 pb-3 border-b border-slate-100 flex justify-between items-center shrink-0"
              >
                <div>
                  <h3 class="font-bold text-slate-900 text-sm">Einen Beitrag posten</h3>
                  <p class="text-[10px] text-slate-550 mt-0.5">
                    Teile deine Gedanken mit der Community
                  </p>
                </div>
                <button
                  @click="isCreatePostOpen = false"
                  class="text-[10px] font-bold text-slate-550 hover:text-slate-700 bg-slate-150 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
                >
                  Abbrechen
                </button>
              </div>

              <!-- Formular -->
              <div class="flex-1 p-4 flex flex-col gap-3 min-h-0">
                <Textarea
                  v-model="newPostText"
                  placeholder="Was gibt es Neues?"
                  class="flex-1 bg-slate-50 border-slate-200 focus:bg-white text-xs rounded-xl p-3 resize-none font-sans font-medium"
                  :disabled="isPosting"
                />
              </div>

              <!-- Footer mit Button -->
              <div class="p-3 border-t border-slate-100 bg-white shrink-0 flex justify-end">
                <Button
                  @click="createPost"
                  :disabled="isPosting || !newPostText.trim()"
                  class="rounded-xl font-bold h-9 px-4 py-2 text-[10px] cursor-pointer flex items-center gap-1.5"
                >
                  <Loader2 v-if="isPosting" class="w-3.5 h-3.5 animate-spin" />
                  <span>Posten</span>
                </Button>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Profil erstellen (falls keine ID vorhanden) -->
        <CreateProfileView v-else @profile-created="handleProfileCreated" />
      </PhoneShell>
    </div>

    <!-- Onboarding-Aufgaben Wrapper -->
    <div
      class="w-full lg:w-[440px] shrink-0 h-[500px] lg:h-full max-h-[750px] flex flex-col min-h-0"
    >
      <OnboardingTasks />
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-enter-from,
.slide-leave-to {
  transform: translateY(100%);
}
</style>
