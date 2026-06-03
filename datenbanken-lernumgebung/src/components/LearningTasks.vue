<script setup>
import { ref, watch, computed } from 'vue';
import { useLearningStore } from '../stores/learningStore';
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
  Hash 
} from 'lucide-vue-next';
import { Button } from '@/components/ui/button';
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from '@/components/ui/carousel';

const learningStore = useLearningStore();

// Metadaten für das Rendern der empfohlenen Blöcke (Mini-Versionen)
const blockMeta = {
  SELECT: {
    label: 'SELECT',
    icon: MousePointerClick,
    color: 'bg-indigo-50 border-indigo-200 text-indigo-700 border'
  },
  FROM: {
    label: 'FROM',
    icon: Database,
    color: 'bg-emerald-50 border-emerald-200 text-emerald-700 border'
  },
  JOIN: {
    label: 'JOIN',
    icon: Merge,
    color: 'bg-rose-50 border-rose-200 text-rose-700 border'
  },
  WHERE: {
    label: 'WHERE',
    icon: Filter,
    color: 'bg-amber-50 border-amber-200 text-amber-700 border'
  },
  ORDER_BY: {
    label: 'ORDER BY',
    icon: ArrowDownUp,
    color: 'bg-orange-50 border-orange-200 text-orange-700 border'
  },
  LIMIT: {
    label: 'LIMIT',
    icon: Hash,
    color: 'bg-slate-50 border-slate-200 text-slate-700 border'
  }
};

const carouselApi = ref(null);

const onInitApi = (api) => {
  carouselApi.value = api;
};

// Falls der Store-Index sich ändert (z.B. durch Klicks auf Vor/Zurück/Überspringen), scrollen wir das Karussell
watch(() => learningStore.activeTaskIndex, (newVal) => {
  if (carouselApi.value && carouselApi.value.selectedScrollSnap() !== newVal) {
    carouselApi.value.scrollTo(newVal);
  }
});

// Hilfsfunktion zur Ermittlung der Farbe eines Levels
const getLevelBadgeClass = (level) => {
  switch (level) {
    case 1: return 'bg-blue-50 border-blue-200 text-blue-700 border';
    case 2: return 'bg-purple-50 border-purple-200 text-purple-700 border';
    case 3: return 'bg-amber-50 border-amber-200 text-amber-700 border';
    case 4: return 'bg-rose-50 border-rose-200 text-rose-700 border';
    default: return 'bg-slate-50 border-slate-200 text-slate-700 border';
  }
};

// Hilfsfunktion zur Ermittlung des Level-Namens
const getLevelName = (level) => {
  switch (level) {
    case 1: return 'Level 1: Beispiel';
    case 2: return 'Level 2: Hilfestellung';
    case 3: return 'Level 3: Fortgeschritten';
    case 4: return 'Level 4: Profi';
    default: return `Level ${level}`;
  }
};

// Berechnen, ob wir am absoluten Ende aller Aufgaben sind
const isAtAbsoluteEnd = computed(() => {
  const isLastPackage = learningStore.activePackageIndex === learningStore.taskPackages.length - 1;
  const isLastTask = learningStore.activeTaskIndex === (learningStore.activePackage?.tasks.length - 1);
  return isLastPackage && isLastTask;
});

// Berechnen, ob wir am absoluten Anfang aller Aufgaben sind
const isAtAbsoluteStart = computed(() => {
  return learningStore.activePackageIndex === 0 && learningStore.activeTaskIndex === 0;
});
</script>

<template>
  <div class="h-full w-full flex flex-col bg-white">
    <!-- Header -->
    <header class="p-4 border-b border-slate-100 flex flex-col gap-3 shrink-0">
      <div class="flex items-center gap-2">
        <BookOpen class="w-5 h-5 text-indigo-600" />
        <h2 class="font-bold text-lg text-slate-800">Lernaufgaben</h2>
      </div>

      <!-- Aufgabenpakete anzeigen als Tabs -->
      <div class="flex gap-1.5 overflow-x-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
        <button
          v-for="(pkg, idx) in learningStore.taskPackages"
          :key="idx"
          @click="learningStore.selectTask(idx, 0)"
          class="flex-1 text-xs font-semibold py-2 px-3 rounded-lg whitespace-nowrap transition-all duration-200"
          :class="learningStore.activePackageIndex === idx
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          {{ idx + 1 }}. {{ pkg.title }}
        </button>
      </div>
    </header>

    <!-- Carousel, um durch die Aufgaben durchanimieren zu können -->
    <div class="flex-1 min-h-0 relative bg-slate-50">
      <Carousel
        class="h-full w-full"
        @init-api="onInitApi"
        :opts="{
          watchDrag: false
        }"
      >
        <CarouselContent class="h-full ml-0">
          <CarouselItem 
            v-for="(task, taskIdx) in learningStore.activePackage?.tasks" 
            :key="taskIdx"
            class="h-full w-full pl-0 flex flex-col p-3"
          >
            <!-- Aufgabenkarte -->
            <div 
              class="flex-1 bg-white rounded-xl border p-5 flex flex-col overflow-hidden transition-all duration-300"
              :class="task.isDone 
                ? 'border-emerald-300 shadow-emerald-50/50 ring-2 ring-emerald-500/10' 
                : 'border-slate-200'"
            >
              <!-- Kopfbereich der Karte -->
              <div class="flex justify-between items-start gap-2 mb-3.5 shrink-0">
                <span 
                  class="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full"
                  :class="getLevelBadgeClass(task.level)"
                >
                  {{ getLevelName(task.level) }}
                </span>

                <span 
                  v-if="task.isDone"
                  class="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  GELÖST
                </span>
              </div>

              <!-- Aufgabentext -->
              <div class="flex-1 overflow-y-auto pr-1 space-y-4">
                <div>
                  <h3 class="font-bold text-slate-800 text-base mb-1.5 flex items-center gap-1.5">
                    {{ task.title }}
                  </h3>
                  <p class="text-sm text-slate-600 leading-relaxed font-medium text-justify whitespace-pre-line">
                    {{ task.description }}
                  </p>
                </div>

                <!-- Benötigte Blöcke -->
                <div v-if="task.useBlock && task.useBlock.length > 0" class="space-y-1.5 pt-1">
                  <h4 class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Benötigte Blöcke:</h4>
                  <div class="flex flex-wrap gap-1.5">
                    <div
                      v-for="bType in task.useBlock"
                      :key="bType"
                      class="flex items-center gap-1 py-1 px-2.5 rounded-md text-xs font-semibold"
                      :class="blockMeta[bType]?.color || 'bg-slate-100 text-slate-600'"
                    >
                      <component :is="blockMeta[bType]?.icon" class="w-3.5 h-3.5 shrink-0" />
                      <span>{{ blockMeta[bType]?.label || bType }}</span>
                    </div>
                  </div>
                </div>

                <!-- Selbsterklärungs-Reflexionsbereich (nur sichtbar wenn gelöst) -->
                <div 
                  v-if="task.isDone && task.selfExplanationPrompt" 
                  class="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2 mt-4"
                >
                  <div class="flex items-center gap-1.5 text-amber-600 font-bold text-xs">
                    <Lightbulb class="w-4 h-4 text-amber-600 fill-amber-200" />
                    <span>BEANTWORTE FÜR DICH SELBST:</span>
                  </div>
                  <p class="text-xs text-slate-800 leading-relaxed font-medium">
                    {{ task.selfExplanationPrompt }}
                  </p>
                </div>
              </div>
            </div>
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    </div>

    <!-- Navigation Footer -->
    <footer class="p-4 bg-white border-t border-slate-150 flex items-center justify-between shrink-0">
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
          class="h-9 text-xs font-semibold px-3 text-slate-500 hover:text-slate-950 gap-1.5 rounded-lg"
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
          :class="learningStore.activeTask?.isDone 
            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100' 
            : 'bg-slate-200 text-slate-400 cursor-not-allowed border-none'"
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
</style>
