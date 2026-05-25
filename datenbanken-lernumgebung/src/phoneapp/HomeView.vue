<script setup>
import { ref, onMounted } from 'vue'
import { supabaseClient } from '@/lib/supabase'
import { Heart, MessageCircle, RotateCw, Loader2, MessageSquareText } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import { Input } from '@/components/ui/input'

const posts = ref([])
const isLoading = ref(false)
const errorMessage = ref('')
const currentUserId = ref(null)

// Lädt die Beiträge aus der Datenbank (Maximal 20).
const loadPosts = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const { data: postsData, error: postsErr } = await supabaseClient
      .from('beiträge')
      .select(`
        id,
        inhalt,
        erstellt_am,
        nutzer:nutzer_id (
          name,
          nutzername
        ),
        likes (count),
        kommentare (count)
      `)
      .order('erstellt_am', { ascending: false })
      .limit(20)

    if (postsErr) throw postsErr

    // Eigene Likes laden, um zu wissen, welche Beiträge der aktuelle Nutzer bereits geliked hat
    let likedPostIds = new Set()
    if (currentUserId.value) {
      const { data: likesData, error: likesErr } = await supabaseClient
        .from('likes')
        .select('beitrag_id')
        .eq('nutzer_id', currentUserId.value)

      if (!likesErr && likesData) {
        likedPostIds = new Set(likesData.map(l => l.beitrag_id))
      }
    }

    posts.value = (postsData || []).map(post => ({
      ...post,
      likesCount: post.likes?.[0]?.count ?? 0,
      hasLiked: likedPostIds.has(post.id)
    }))
  } catch (err) {
    console.error('Error loading posts:', err)
    errorMessage.value = 'Fehler beim Laden der Beiträge.'
  } finally {
    isLoading.value = false
  }
}

// Lädt die Beiträge direkt nach dem Laden dieser View.
onMounted(() => {
  const userId = localStorage.getItem('userId')
  if (userId) {
    currentUserId.value = parseInt(userId)
  }
  loadPosts()
})

// Funktion zum Liken / Entliken eines Beitrags
const toggleLike = async (post) => {
  if (!currentUserId.value) return

  const originalHasLiked = post.hasLiked
  const originalLikesCount = post.likesCount

  // Optimistisches UI-Update
  post.hasLiked = !post.hasLiked
  post.likesCount = post.hasLiked ? post.likesCount + 1 : Math.max(0, post.likesCount - 1)

  try {
    if (originalHasLiked) {
      // Like aus Datenbank entfernen
      const { error } = await supabaseClient
        .from('likes')
        .delete()
        .eq('beitrag_id', post.id)
        .eq('nutzer_id', currentUserId.value)

      if (error) throw error
    } else {
      // Like in Datenbank eintragen
      const { error } = await supabaseClient
        .from('likes')
        .insert({
          beitrag_id: post.id,
          nutzer_id: currentUserId.value
        })

      if (error) throw error
    }
  } catch (err) {
    console.error('Error toggling like:', err)
    // Rollback bei Fehler
    post.hasLiked = originalHasLiked
    post.likesCount = originalLikesCount
  }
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
      .select(`
        id,
        inhalt,
        erstellt_am,
        nutzer:nutzer_id (
          name,
          nutzername
        )
      `)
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
  if (!text || !activePost.value || !currentUserId.value) return

  try {
    const { data, error } = await supabaseClient
      .from('kommentare')
      .insert({
        beitrag_id: activePost.value.id,
        nutzer_id: currentUserId.value,
        inhalt: text
      })
      .select(`
        id,
        inhalt,
        erstellt_am,
        nutzer:nutzer_id (
          name,
          nutzername
        )
      `)

    if (error) throw error

    if (data && data.length > 0) {
      comments.value.unshift(data[0])
      
      // Kommentar-Zähler des Beitrags lokal erhöhen
      activePost.value.kommentare = activePost.value.kommentare || [{ count: 0 }]
      if (activePost.value.kommentare[0]) {
        activePost.value.kommentare[0].count++
      } else {
        activePost.value.kommentare[0] = { count: 1 }
      }
    }
    newCommentText.value = ''
  } catch (err) {
    console.error('Error submitting comment:', err)
  }
}

// Gibt die erste Initiale eines Namens zurück.
const getFirstInitial = (name) => {
  if (!name) return '?'
  return name.trim()[0].toUpperCase()
}

// Gibt einen zufälligen Farbverlauf zurück.
const getRandomGradient = () => {
  const gradients = [
    'from-pink-500 to-rose-500',
    'from-purple-500 to-indigo-500',
    'from-blue-500 to-cyan-500',
    'from-teal-500 to-emerald-500',
    'from-amber-500 to-orange-500',
    'from-fuchsia-500 to-purple-500'
  ]

  let randomIndex = Math.floor(Math.random() * gradients.length)
  return gradients[randomIndex]
}

// Formatiert das Datum in ein deutsches Format.
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div class="h-full w-full flex flex-col bg-slate-50 min-w-0 overflow-hidden">
    <!-- Header mit Titel und Refresh Button -->
    <div class="p-3 bg-white border-b border-slate-100 flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-slate-900">
          Neuste Beiträge
        </h2>
        <p class="text-xs text-slate-500">Aktuelle Neuigkeiten aus der Community</p>
      </div>

      <Button 
        @click="loadPosts"
        :disabled="isLoading"
        variant="outline"
        title="Beiträge aktualisieren"
        class="p-2 w-8 h-8 rounded-full shadow-none"
      >
        <RotateCw 
          class="w-4.5 h-4.5 text-slate-600" 
          :class="{ 'animate-spin': isLoading }"
        />
      </Button>
    </div>

    <!-- Inhaltsbereich (scrollbare Liste) -->
    <div class="flex-1 overflow-y-auto p-3 min-h-0 min-w-0 w-full">
      <!-- Loading-Zustand -->
      <div v-if="isLoading && posts.length === 0" class="flex flex-col items-center justify-center py-20 gap-3">
        <Spinner class="w-8 h-8 text-slate-400" />
        <p class="text-xs text-slate-400 font-medium">Lade Beiträge...</p>
      </div>

      <!-- Fehler-Zustand -->
      <div v-else-if="errorMessage" class="flex flex-col items-center justify-center py-16 text-center text-rose-500">
        <p class="text-sm font-medium">{{ errorMessage }}</p>
        <button 
          @click="loadPosts" 
          class="mt-3 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 rounded-xl transition-all"
        >
          Erneut versuchen
        </button>
      </div>

      <!-- Beiträge Liste -->
      <div v-else-if="posts.length > 0" class="flex flex-col gap-2 min-w-0 w-full">
        <div 
          v-for="post in posts" 
          :key="post.id"
          class="flex gap-3.5 p-3 bg-white rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all duration-300 cursor-pointer min-w-0 w-full"
        >
          <!-- Erste Initiale vom Namen im Kreis -->
          <div 
            class="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0 bg-gradient-to-br"
            :class="getRandomGradient()"
          >
            {{ getFirstInitial(post.nutzer?.name || '?') }}
          </div>

          <!-- Post-Details -->
          <div class="flex-1 min-w-0">
            <!-- Kopfzeile: Name links, Datum & Uhrzeit rechts -->
            <div class="flex justify-between items-baseline gap-2">
              <span class="font-bold text-slate-800 text-sm truncate">
                {{ post.nutzer?.name || 'Unbekannt' }}
              </span>
              <span class="text-[10px] text-slate-400 shrink-0 font-medium">
                {{ formatDate(post.erstellt_am) }}
              </span>
            </div>

            <!-- Username -->
            <div class="text-[11px] text-slate-400">
              @{{ post.nutzer?.nutzername || 'unbekannt' }}
            </div>

            <!-- Beitrags-Text -->
            <p class="text-xs text-slate-600 mt-2.5 break-words break-all whitespace-pre-wrap">
              {{ post.inhalt }}
            </p>
            
            <!-- Interaktionen (Likes & Kommentare) -->
            <div class="flex items-center gap-6 mt-3.5 text-slate-450 border-t border-slate-50 pt-2.5">
              <!-- Herz (Likes) -->
              <button 
                @click.stop="toggleLike(post)"
                class="flex items-center gap-1.5 transition-all active:scale-90 cursor-pointer outline-none select-none hover:text-rose-500"
                :class="post.hasLiked ? 'text-rose-500' : 'text-slate-400'"
              >
                <Heart 
                  class="w-4 h-4 transition-colors" 
                  :class="post.hasLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'"
                />
                <span class="text-xs font-semibold">{{ post.likesCount }}</span>
              </button>
              
              <!-- Kommentar Button -->
              <button 
                @click.stop="openComments(post)"
                class="flex items-center gap-1.5 transition-all active:scale-90 cursor-pointer outline-none select-none text-slate-400 hover:text-blue-500"
              >
                <MessageCircle class="w-4 h-4 transition-colors" />
                <span class="text-xs font-semibold">{{ post.kommentare?.[0]?.count ?? 0 }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Leere Beiträge Zustand -->
      <div v-else class="flex flex-col items-center justify-center py-20 text-center">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
          <MessageSquareText class="w-5.5 h-5.5 text-slate-400" />
        </div>
        <h3 class="font-semibold text-slate-700 text-sm">Keine Beiträge</h3>
        <p class="text-xs text-slate-400 mt-1 max-w-[220px]">
          Es gibt noch keine Beiträge in der Datenbank.
        </p>
        <button 
          @click="loadPosts" 
          class="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 rounded-xl transition-all"
        >
          Aktualisieren
        </button>
      </div>
    </div>
  </div>

  <!-- Bottom Sheet für Kommentare -->
  <Transition name="fade">
    <div 
      v-if="isCommentsOpen" 
      class="absolute inset-0 bg-black/50 z-45" 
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
      <div class="px-3 pb-3 border-b border-slate-100 flex justify-between items-center shrink-0">
        <div>
          <h3 class="font-bold text-slate-900 text-sm">Kommentare</h3>
          <p class="text-[10px] text-slate-500 mt-0.5">Zum Beitrag von @{{ activePost?.nutzer?.nutzername }}</p>
        </div>
        <button 
          @click="isCommentsOpen = false" 
          class="text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
        >
          Schließen
        </button>
      </div>

      <!-- Kommentarliste (scrollbar) -->
      <div class="flex-1 overflow-y-auto p-3 flex flex-col gap-3 min-h-0">
        <div v-if="isCommentsLoading" class="flex flex-col items-center justify-center py-12 gap-2">
          <Loader2 class="w-6 h-6 text-slate-400 animate-spin" />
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
              :class="getRandomGradient()"
            >
              {{ getFirstInitial(comment.nutzer?.name || '?') }}
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-xs text-slate-800 truncate">{{ comment.nutzer?.name || 'Unbekannt' }}</span>
                <span class="text-[9px] text-slate-400 truncate">@{{ comment.nutzer?.nutzername }}</span>
                <span class="text-[8px] text-slate-350 ml-auto font-medium shrink-0">{{ formatDate(comment.erstellt_am) }}</span>
              </div>
              <p class="text-xs text-slate-800 mt-1 break-words">
                {{ comment.inhalt }}
              </p>
            </div>
          </div>
        </div>
        
        <div v-else class="flex flex-col items-center justify-center py-16 text-center">
          <MessageCircle class="w-8 h-8 text-slate-400 mb-2" />
          <p class="text-xs text-slate-400 font-semibold">Keine Kommentare</p>
          <p class="text-[10px] text-slate-350 mt-0.5 max-w-[200px]">
            Schreibe den ersten Kommentar zu diesem Beitrag.
          </p>
        </div>
      </div>

      <!-- Kommentar-Eingabebereich -->
      <div class="p-4 border-t border-slate-100 bg-white shrink-0 flex items-center gap-2">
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
