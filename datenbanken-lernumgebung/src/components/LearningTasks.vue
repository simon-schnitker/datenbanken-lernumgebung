<script setup>
import { ref, watch, computed } from 'vue'
import { useLearningStore } from '../stores/learningStore'
import {
  ArrowLeft,
  ArrowRight,
  SkipForward,
  CheckCircle2,
  Award,
  Lightbulb,
  BookOpen,
  Sparkles,
  MousePointerClick,
  Database,
  Merge,
  Filter,
  ArrowDownUp,
  Hash,
  Play,
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

const learningStore = useLearningStore()

// Metadaten für das Rendern der empfohlenen Blöcke (Mini-Versionen)
const blockMeta = {
  SELECT: {
    label: 'SELECT',
    icon: MousePointerClick,
    color: 'bg-indigo-50 border-indigo-300 text-indigo-700 border',
  },
  FROM: {
    label: 'FROM',
    icon: Database,
    color: 'bg-emerald-50 border-emerald-300 text-emerald-700 border',
  },
  JOIN: {
    label: 'JOIN',
    icon: Merge,
    color: 'bg-rose-50 border-rose-300 text-rose-700 border',
  },
  WHERE: {
    label: 'WHERE',
    icon: Filter,
    color: 'bg-amber-50 border-amber-300 text-amber-700 border',
  },
  ORDER_BY: {
    label: 'ORDER BY',
    icon: ArrowDownUp,
    color: 'bg-orange-50 border-orange-300 text-orange-700 border',
  },
  LIMIT: {
    label: 'LIMIT',
    icon: Hash,
    color: 'bg-slate-50 border-slate-300 text-slate-700 border',
  },
}

// Styling-Details für die 4 Aufgabenpakete
const packageMeta = [
  {
    title: 'SELECT und FROM',
    colorClass: 'bg-indigo-600',
    lightBgClass: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    textColor: 'text-indigo-650',
  },
  {
    title: 'WHERE',
    colorClass: 'bg-amber-600',
    lightBgClass: 'bg-amber-50 border-amber-200 text-amber-700',
    textColor: 'text-amber-650',
  },
  {
    title: 'ORDER BY und LIMIT',
    colorClass: 'bg-orange-600',
    lightBgClass: 'bg-orange-50 border-orange-200 text-orange-700',
    textColor: 'text-orange-655',
  },
  {
    title: 'JOINS',
    colorClass: 'bg-rose-600',
    lightBgClass: 'bg-rose-50 border-rose-200 text-rose-700',
    textColor: 'text-rose-650',
  },
]

const carouselApi = ref(null)

const onInitApi = (api) => {
  carouselApi.value = api
  // Nach Initialisierung direkt zur aktuellen Aufgabe springen
  api.scrollTo(activeGlobalIndex.value, true)
}

// Berechnen aller Aufgaben als flache Liste
const allTasks = computed(() => {
  const list = []
  learningStore.taskPackages.forEach((pkg, pkgIdx) => {
    pkg.tasks.forEach((task, taskIdx) => {
      list.push({
        task,
        pkgIdx,
        taskIdx,
        pkgTitle: pkg.title,
      })
    })
  })
  return list
})

// Berechnen des globalen Index der aktiven Aufgabe
const activeGlobalIndex = computed(() => {
  let index = 0
  for (let i = 0; i < learningStore.taskPackages.length; i++) {
    if (i < learningStore.activePackageIndex) {
      index += learningStore.taskPackages[i].tasks.length
    } else {
      index += learningStore.activeTaskIndex
      break
    }
  }
  return index
})

// Metadaten des aktuell aktiven Aufgabenpakets
const activePackageMeta = computed(() => {
  return packageMeta[learningStore.activePackageIndex] || packageMeta[0]
})

// Steuert das Scrollen des Karussells, wenn sich der aktive Task-Index im Store ändert
watch(activeGlobalIndex, (newVal) => {
  if (carouselApi.value && carouselApi.value.selectedScrollSnap() !== newVal) {
    carouselApi.value.scrollTo(newVal)
  }
})

// Hilfsfunktion zur Ermittlung der Klasse des Aufgabentyps
const getTaskTypeBadgeClass = (taskIdx) => {
  switch (taskIdx) {
    case 0:
      return 'bg-blue-50 border-blue-200 text-blue-700 border'
    case 1:
      return 'bg-amber-50 border-amber-200 text-amber-700 border'
    case 2:
      return 'bg-red-50 border-red-200 text-red-700 border'
    default:
      return 'bg-slate-50 border-slate-200 text-slate-700 border'
  }
}

// Hilfsfunktion zur Ermittlung des Aufgabentyp-Namens
const getTaskTypeName = (taskIdx) => {
  switch (taskIdx) {
    case 0:
      return 'Beispielaufgabe'
    case 1:
      return 'Aufgabe mit Hilfestellung'
    case 2:
      return 'Profi'
    default:
      return `Aufgabe ${taskIdx + 1}`
  }
}

// Hilfsfunktion zur Ermittlung der Farbe und des Icons für den Step
const getStepBlockMeta = (blockType) => {
  if (blockType === 'RUN') {
    return {
      label: 'Ausführen',
      icon: Play,
      color: 'bg-blue-50 border-blue-200 text-blue-705 border',
    }
  }
  return (
    blockMeta[blockType] || {
      label: 'Aktion',
      icon: Sparkles,
      color: 'bg-slate-50 border-slate-200 text-slate-600 border',
    }
  )
}

// Hilfsfunktion zur Ermittlung der Farbe der Fortschrittspunkte unter den Tabs
const getIndicatorClass = (pkgIdx, taskIdx, task) => {
  const isActive =
    pkgIdx === learningStore.activePackageIndex && taskIdx === learningStore.activeTaskIndex
  if (isActive) {
    switch (pkgIdx) {
      case 0:
        return 'bg-indigo-600 w-4'
      case 1:
        return 'bg-yellow-400 w-4'
      case 2:
        return 'bg-orange-400 w-4'
      case 3:
        return 'bg-rose-400 w-4'
      default:
        return 'bg-slate-800 w-4'
    }
  } else if (task.isDone) {
    return 'bg-emerald-500 w-1.5'
  } else {
    return 'bg-slate-300 w-1.5'
  }
}

// Berechnen, ob wir am absoluten Ende aller Aufgaben sind
const isAtAbsoluteEnd = computed(() => {
  const isLastPackage = learningStore.activePackageIndex === learningStore.taskPackages.length - 1
  const isLastTask = learningStore.activeTaskIndex === learningStore.activePackage?.tasks.length - 1
  return isLastPackage && isLastTask
})

// Berechnen, ob wir am absoluten Anfang aller Aufgaben sind
const isAtAbsoluteStart = computed(() => {
  return learningStore.activePackageIndex === 0 && learningStore.activeTaskIndex === 0
})
</script>

<template>
  <div class="h-full w-full flex flex-col bg-white">
    <!-- Header -->
    <header class="p-4 border-b border-slate-200 flex flex-col gap-3 shrink-0">
      <div class="flex items-center gap-2">
        <BookOpen class="w-5 h-5 text-cyan-700" />
        <h2 class="font-bold text-lg text-slate-800">Lernaufgaben</h2>
      </div>

      <!-- Aufgabenpakete Navigation -->
      <div class="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
        <div
          class="flex items-center justify-between text-xs font-bold text-slate-800 tracking-wide uppercase select-none"
        >
          <template v-for="(pkg, idx) in learningStore.taskPackages" :key="idx">
            <div class="flex flex-col items-center gap-1.5 flex-1">
              <button
                @click="learningStore.selectTask(idx, 0)"
                class="whitespace-nowrap px-1 py-0.5 text-center"
                :class="
                  learningStore.activePackageIndex === idx
                    ? `${activePackageMeta.textColor} font-extrabold text-xs tracking-wider scale-105`
                    : 'text-[12px] text-black font-bold'
                "
              >
                {{
                  learningStore.activePackageIndex === idx ? `AUFGABENPAKET ${idx + 1}` : idx + 1
                }}
              </button>

              <!-- Drei Indikatoren unter jedem Paket-Reiter -->
              <div class="flex gap-1 justify-center w-full">
                <span
                  v-for="(task, tIdx) in pkg.tasks"
                  :key="tIdx"
                  class="h-1 rounded-full transition-all duration-300"
                  :class="getIndicatorClass(idx, tIdx, task)"
                ></span>
              </div>
            </div>

            <!-- Separator | -->
            <span
              v-if="idx < learningStore.taskPackages.length - 1"
              class="text-slate-300 font-normal text-[11px] self-start mt-0.5"
              >|</span
            >
          </template>
        </div>
      </div>
    </header>

    <!-- Carousel, um durch die Aufgaben durchanimieren zu können -->
    <div class="flex-1 min-h-0 relative bg-white">
      <Carousel
        class="h-full w-full"
        @init-api="onInitApi"
        :opts="{
          watchDrag: false,
        }"
      >
        <CarouselContent class="h-full ml-0">
          <CarouselItem
            v-for="(item, idx) in allTasks"
            :key="idx"
            class="h-full w-full pl-0 flex flex-col"
          >
            <!-- Aufgabenkarte -->
            <div
              class="flex-1 bg-white flex flex-col overflow-hidden transition-all duration-300 border-l-4"
              :class="
                item.task.isDone ? 'border-l-emerald-500 bg-emerald-50/5' : 'border-l-transparent'
              "
            >
              <!-- Header der Karte: Titel + Pille/Badge -->
              <div
                class="flex justify-between items-center gap-3 shrink-0 border-slate-100 px-5 pt-7 pb-4"
              >
                <h3
                  class="font-bold text-black text-[17px] uppercase tracking-wide flex-1 leading-snug"
                >
                  {{ item.task.title }}
                </h3>

                <div class="flex items-center gap-1.5 shrink-0">
                  <span
                    class="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shrink-0"
                    :class="getTaskTypeBadgeClass(item.taskIdx)"
                  >
                    {{ getTaskTypeName(item.taskIdx) }}
                  </span>
                  <span
                    v-if="item.task.isDone"
                    class="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2 py-1 rounded-full"
                  >
                    <CheckCircle2 class="w-3 h-3" />
                    GELÖST
                  </span>
                </div>
              </div>

              <!-- Aufgabentext -->
              <div class="flex-1 overflow-y-auto px-5 space-y-8">
                <!-- BESCHREIBUNG -->
                <div v-if="item.task.intro" class="space-y-1.5">
                  <h4 class="text-[11px] font-bold text-sky-700 uppercase tracking-wide">
                    Beschreibung
                  </h4>
                  <p
                    class="text-[15px] text-black whitespace-pre-line text-justify"
                    v-html="item.task.intro"
                  ></p>
                </div>

                <!-- DEINE AUFGABE -->
                <div class="space-y-1">
                  <h4 class="text-[11px] font-bold text-sky-700 uppercase tracking-wide">
                    Deine Aufgabe
                  </h4>
                  <p
                    class="text-[15px] text-black whitespace-pre-line"
                    v-html="item.task.taskDescription"
                  ></p>

                  <!-- Steps -->
                  <div v-if="item.task.steps && item.task.steps.length > 0" class="space-y-2 pt-2">
                    <div
                      v-for="(step, sIdx) in item.task.steps"
                      :key="sIdx"
                      class="flex items-start gap-3.5 p-3.5 bg-slate-50 border border-slate-300 rounded-xl transition-all hover:bg-slate-50"
                    >
                      <!-- Icon links -->
                      <div
                        class="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center"
                        :class="getStepBlockMeta(step.blockType).color"
                      >
                        <component
                          :is="getStepBlockMeta(step.blockType).icon"
                          class="w-4.5 h-4.5"
                        />
                      </div>

                      <!-- Textbereich rechts -->
                      <div class="flex-1 min-w-0 flex flex-col">
                        <span
                          class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5"
                          >Schritt {{ sIdx + 1 }}</span
                        >
                        <h5
                          class="text-[14px] font-bold uppercase text-black leading-tight mb-1"
                          v-html="step.title"
                        ></h5>
                        <p class="text-[13px] text-slate-900" v-html="step.text"></p>

                        <!-- Optionaler Hilfetext für den Schritt -->
                        <div
                          v-if="step.helpText"
                          class="mt-2 text-[11px] text-slate-700 bg-white border border-slate-100 rounded-lg p-2 flex items-start gap-1.5"
                        >
                          <Lightbulb
                            class="w-3.5 h-3.5 text-amber-500 fill-amber-100 shrink-0 mt-0.5"
                          />
                          <span v-html="step.helpText"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Benötigte Blöcke -->
                <div v-if="item.task.useBlock && item.task.useBlock.length > 0" class="space-y-1.5">
                  <h4 class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                    Benötigte Blöcke
                  </h4>
                  <div class="flex flex-wrap gap-1.5">
                    <div
                      v-for="bType in item.task.useBlock"
                      :key="bType"
                      class="flex items-center gap-1 py-1 px-2.5 rounded-md text-xs font-semibold"
                      :class="blockMeta[bType]?.color || 'bg-slate-100 text-slate-600'"
                    >
                      <component :is="blockMeta[bType]?.icon" class="w-3.5 h-5 shrink-0" />
                      <span>{{ blockMeta[bType]?.label || bType }}</span>
                    </div>
                  </div>
                </div>

                <!-- Selbsterklärungs-Reflexionsbereich (nur sichtbar wenn gelöst) -->
                <div
                  v-if="item.task.isDone && item.task.selfExplanationPrompt"
                  class="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2 mt-4"
                >
                  <div class="flex items-center gap-1.5 text-amber-600 font-bold text-xs">
                    <Lightbulb class="w-4 h-4 text-amber-600 fill-amber-200" />
                    <span>BEANTWORTE FÜR DICH SELBST:</span>
                  </div>
                  <p
                    class="text-xs text-slate-800 leading-relaxed font-medium"
                    v-html="item.task.selfExplanationPrompt"
                  ></p>
                </div>
              </div>
            </div>
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    </div>

    <!-- Navigation Footer -->
    <footer
      class="p-4 bg-slate-50 border-t border-slate-150 flex items-center justify-between shrink-0"
    >
      <!-- Links: Zurück und Überspringen -->
      <div class="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          class="h-9 w-9 rounded-lg border-slate-200 hover:bg-slate-100 text-slate-600"
          @click="learningStore.prevTask()"
          :disabled="isAtAbsoluteStart"
          title="Vorherige Aufgabe"
        >
          <ArrowLeft class="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          class="h-9 text-xs font-semibold px-3 text-slate-950 gap-1.5 rounded-lg"
          @click="learningStore.skipTask()"
          :disabled="isAtAbsoluteEnd"
          title="Aufgabe überspringen"
        >
          <SkipForward class="w-3.5 h-3.5" />
          <span>Überspringen</span>
        </Button>
      </div>

      <!-- Rechts: Nächste Aufgabe -->
      <div>
        <Button
          class="h-9 text-xs font-bold gap-1 px-4.5 rounded-lg shadow-sm transition-all duration-200"
          :class="
            learningStore.activeTask?.isDone
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed border-none'
          "
          :disabled="!learningStore.activeTask?.isDone"
          @click="learningStore.nextTask()"
        >
          <template v-if="isAtAbsoluteEnd">
            <Award class="w-4 h-4 text-amber-300" />
            <span>Abgeschlossen!</span>
          </template>
          <template v-else>
            <span>Nächste Aufgabe</span>
            <ArrowRight class="w-4 h-4" />
          </template>
        </Button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
:deep(b) {
  font-weight: 700 !important;
}
</style>
