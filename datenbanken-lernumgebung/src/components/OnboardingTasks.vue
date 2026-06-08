<script setup>
import { useOnboardingStore } from '@/stores/onboardingStore'
import {
  Sparkles,
  UserPlus,
  Heart,
  PlusCircle,
  MessageSquare,
  Users,
  Compass,
  Trophy,
  Footprints,
} from 'lucide-vue-next'

const onboardingStore = useOnboardingStore()
</script>

<template>
  <div
    class="h-full w-full flex flex-col bg-white rounded-2xl border border-slate-300 overflow-hidden"
  >
    <!-- Header -->
    <header class="p-5 border-b border-slate-100 bg-slate-50/50 shrink-0">
      <div class="flex items-center gap-2 mb-3">
        <div class="p-1.5 bg-indigo-50 rounded-lg text-indigo-650">
          <Footprints class="w-5 h-5" />
        </div>
        <h2 class="font-bold text-lg text-slate-800">Erste Schritte</h2>
      </div>
      <p class="text-sm text-slate-800 leading-relaxed">
        Willkommen in der Lernumgebung für Datenbanken! Links findest du ein Smartphone, indem eine
        Social Media-App simuliert wird. Mit dieser können du und deine Klassenkameraden gemeinsam
        Beiträge posten, diese liken und kommentieren. Lerne zu Beginn die App kennen und erledige
        die 5 untenstehenden Einstiegsaufgaben.
      </p>
    </header>

    <!-- Progress -->
    <div class="px-5 py-4 border-b border-slate-150 shrink-0">
      <div class="flex justify-between items-center mb-1.5">
        <span class="text-xs font-bold text-slate-700">Dein Fortschritt</span>
        <span class="text-xs font-extrabold text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded-full">
          {{ onboardingStore.completedTasksCount }} von 5 erledigt
        </span>
      </div>
      <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div
          class="bg-gradient-to-r from-indigo-500 to-blue-600 h-full rounded-full transition-all duration-500 ease-out"
          :style="{ width: `${onboardingStore.progressPercentage}%` }"
        ></div>
      </div>
    </div>

    <!-- Task List -->
    <div class="flex-1 overflow-y-auto p-5 space-y-4">
      <!-- 1. Profil erstellen -->
      <div
        class="flex gap-3.5 p-3.5 rounded-xl border transition-all duration-300 select-none items-start"
        :class="
          onboardingStore.isAccountCreated
            ? 'bg-emerald-50 border-emerald-200 shadow-xs'
            : 'bg-white border-slate-150 hover:border-slate-200'
        "
      >
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <UserPlus
              class="w-4 h-4 text-black shrink-0"
              :class="{ 'text-emerald-650': onboardingStore.isAccountCreated }"
            />
            <h4
              class="font-bold text-xs text-black"
              :class="{ 'line-through': onboardingStore.isAccountCreated }"
            >
              Registrierung
            </h4>
          </div>
          <p
            class="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium"
            :class="{ 'line-through text-slate-500': onboardingStore.isAccountCreated }"
          >
            Erstelle dir ein Profil in der App.
          </p>
        </div>
      </div>

      <!-- 2. Likes vergeben -->
      <div
        class="flex gap-3.5 p-3.5 rounded-xl border transition-all duration-300 select-none items-start"
        :class="
          onboardingStore.isLikesCompleted
            ? 'bg-emerald-50 border-emerald-200 shadow-xs'
            : 'bg-white border-slate-150 hover:border-slate-200'
        "
      >
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5">
              <Heart
                class="w-4 h-4 text-black shrink-0"
                :class="{ 'text-emerald-650 fill-emerald-100': onboardingStore.isLikesCompleted }"
              />
              <h4
                class="font-bold text-xs text-black"
                :class="{ 'line-through': onboardingStore.isLikesCompleted }"
              >
                Beiträge liken
              </h4>
            </div>
            <span
              class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md"
              :class="
                onboardingStore.isLikesCompleted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              "
            >
              {{ onboardingStore.tasks.likesCount }} / 3
            </span>
          </div>
          <p
            class="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium"
            :class="{ 'line-through text-slate-500': onboardingStore.isLikesCompleted }"
          >
            Like mindestens 3 Beiträge.
          </p>
        </div>
      </div>

      <!-- 3. Beitrag posten -->
      <div
        class="flex gap-3.5 p-3.5 rounded-xl border transition-all duration-300 select-none items-start"
        :class="
          onboardingStore.isPostCompleted
            ? 'bg-emerald-50 border-emerald-200 shadow-xs'
            : 'bg-white border-slate-150 hover:border-slate-200'
        "
      >
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <PlusCircle
              class="w-4 h-4 text-black shrink-0"
              :class="{ 'text-emerald-650': onboardingStore.isPostCompleted }"
            />
            <h4
              class="font-bold text-xs text-black"
              :class="{ 'line-through': onboardingStore.isPostCompleted }"
            >
              Eigener Beitrag
            </h4>
          </div>
          <p
            class="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium"
            :class="{ 'line-through text-slate-500': onboardingStore.isPostCompleted }"
          >
            Poste einen eigenen Beitrag.
          </p>
        </div>
      </div>

      <!-- 4. Kommentieren -->
      <div
        class="flex gap-3.5 p-3.5 rounded-xl border transition-all duration-300 select-none items-start"
        :class="
          onboardingStore.isCommentCompleted
            ? 'bg-emerald-50 border-emerald-200 shadow-xs'
            : 'bg-white border-slate-150 hover:border-slate-200'
        "
      >
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <MessageSquare
              class="w-4 h-4 text-black shrink-0"
              :class="{ 'text-emerald-650': onboardingStore.isCommentCompleted }"
            />
            <h4
              class="font-bold text-xs text-black"
              :class="{ 'line-through': onboardingStore.isCommentCompleted }"
            >
              Diskutieren
            </h4>
          </div>
          <p
            class="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium"
            :class="{ 'line-through text-slate-500': onboardingStore.isCommentCompleted }"
          >
            Schreibe mindestens einen Kommentar bei einem Beitrag einer anderen Person.
          </p>
        </div>
      </div>

      <!-- 5. Personen folgen -->
      <div
        class="flex gap-3.5 p-3.5 rounded-xl border transition-all duration-300 select-none items-start"
        :class="
          onboardingStore.isFollowsCompleted
            ? 'bg-emerald-50 border-emerald-200 shadow-xs'
            : 'bg-white border-slate-150 hover:border-slate-200'
        "
      >
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5">
              <Users
                class="w-4 h-4 text-black shrink-0"
                :class="{ 'text-emerald-650': onboardingStore.isFollowsCompleted }"
              />
              <h4
                class="font-bold text-xs text-black"
                :class="{ 'line-through': onboardingStore.isFollowsCompleted }"
              >
                Personen folgen
              </h4>
            </div>
            <span
              class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md"
              :class="
                onboardingStore.isFollowsCompleted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              "
            >
              {{ onboardingStore.tasks.followsCount }} / 2
            </span>
          </div>
          <p
            class="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium"
            :class="{ 'line-through text-slate-500': onboardingStore.isFollowsCompleted }"
          >
            Folge mindestens 2 Personen. Du gelangst zu anderen Profilen über die Suche oder indem
            du auf ihre Profilnamen klickst.
          </p>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer
      class="p-4 border-t flex items-start gap-2.5 shrink-0 text-xs select-none transition-all duration-300"
      :class="
        onboardingStore.completedTasksCount < 5
          ? 'bg-slate-50 border-t border-slate-200 text-slate-500'
          : 'bg-yellow-200 border-yellow-200 text-yellow-900'
      "
    >
      <template v-if="onboardingStore.completedTasksCount < 5">
        <Compass class="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
        <span class="text-xs text-black font-medium leading-relaxed">
          Schließe alle Aufgaben ab, um die App vollständig kennenzulernen!
        </span>
      </template>
      <template v-else>
        <Trophy class="w-5 h-5 text-yellow-600 mt-0.5 shrink-0 animate-bounce" />
        <span class="text-black font-medium leading-relaxed text-sm flex-1">
          Du hast alle Aufgaben abgeschlossen! Klicke nun oben rechts auf den Tab
          <strong>Blick hinter die Kulissen</strong> und bearbeite die Lernaufgaben.
        </span>
      </template>
    </footer>
  </div>
</template>

<style scoped></style>
