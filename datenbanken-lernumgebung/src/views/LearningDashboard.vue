<script setup>
import { ref } from 'vue'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'

import DatabaseModel from '@/components/DatabaseModel.vue'
import SqlBlockEditor from '@/components/SqlBlockEditor.vue'
import SqlTextEditor from '@/components/SqlTextEditor.vue'
import SegmentedControl from '@/components/SegmentedControl.vue'

const editorMode = ref('blocks') // 'blocks' oder 'text'

// Optionen für den Switch, zum Umschalten zwischen dem SQL-Text-Editor und dem SQL-Block-Editor
const editorToggleOptions = [
  { value: 'text', label: 'SQL' },
  { value: 'blocks', label: 'Blöcke' }
]
</script>

<template>
  <splitpanes class="flex-1 theme-modern" :maximize-panes="false">
    <!-- Linke Seite: Editor und EER-Modell -->
    <pane size="70">
      <splitpanes horizontal class="theme-modern" :maximize-panes="false">
        <!-- Oben: Editor -->
        <pane size="50" min-size="30" max-size="70">
          <div class="card h-full w-full relative flex flex-col">

            <!-- Editor Bereich -->
            <div class="flex-1 overflow-auto">
              <SqlBlockEditor v-if="editorMode === 'blocks'" @switch-mode="editorMode = 'text'" />
              <SqlTextEditor v-else @switch-mode="editorMode = 'blocks'" />
            </div>
          </div>
        </pane>

        <!-- Unten: EER-Modell -->
        <pane size="50">
          <div class="card h-full w-full">
            <DatabaseModel class="h-full border-none rounded-none" />
          </div>
        </pane>
      </splitpanes>
    </pane>

    <!-- Rechte Seite: Aufgaben -->
    <pane size="30" min-size="20" max-size="40">
      <div class="card h-full w-full p-6 flex flex-col items-center justify-center text-center">
        <h2 class="font-bold text-xl text-slate-700 mb-2">Lernaufgaben</h2>
        <p class="text-slate-500">Hier kommen später die Aufgabenstellungen hin.</p>
      </div>
    </pane>
  </splitpanes>
</template>

<style>
@reference "tailwindcss";

.card {
  @apply bg-white rounded-2xl border border-slate-200 overflow-hidden;
}

.theme-modern.splitpanes .splitpanes__pane {
  background-color: transparent;
  transition: none !important;
}

.theme-modern.splitpanes .splitpanes__splitter {
  background-color: transparent;
  position: relative;
  transition: background-color 0.2s;
}

.theme-modern.splitpanes--vertical > .splitpanes__splitter {
  width: 8px;
  cursor: col-resize;
}

.theme-modern.splitpanes--horizontal > .splitpanes__splitter {
  height: 8px;
  cursor: row-resize;
}

.theme-modern.splitpanes .splitpanes__splitter:before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  transition: opacity 0.4s;
  background-color: #6366f1;
  opacity: 0;
  z-index: 10;
  border-radius: 999px;
}

.theme-modern.splitpanes .splitpanes__splitter:hover:before,
.theme-modern.splitpanes .splitpanes__splitter:active:before {
  opacity: 1;
}

.theme-modern.splitpanes--vertical > .splitpanes__splitter:before {
  left: 2px;
  right: 2px;
  height: 100%;
}

.theme-modern.splitpanes--horizontal > .splitpanes__splitter:before {
  top: 2px;
  bottom: 2px;
  width: 100%;
}
</style>
