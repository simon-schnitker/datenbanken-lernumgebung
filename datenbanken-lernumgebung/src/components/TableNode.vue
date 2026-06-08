<template>
  <div class="bg-white rounded-2xl shadow-xl min-w-[220px] overflow-hidden">
    <!-- Header der Tabelle -->
    <div
      class="text-white font-bold px-4 py-2 text-center text-[15px] uppercase"
      :class="data.headerColor"
    >
      {{ data.tableName }}
    </div>

    <!-- Spalten der Tabelle -->
    <div class="py-1">
      <div
        v-for="col in data.columns"
        :key="col.name"
        class="px-3 py-1.5 text-sm flex items-center gap-2 relative hover:bg-slate-100 transition-colors"
      >
        <!-- Diese Handles sind Punkte an denen man die Kanten anbringen kann (Linke Seite) -->
        <Handle type="target" :id="`left-target-${col.name}`" position="left" class="opacity-0" />
        <Handle type="source" :id="`left-source-${col.name}`" position="left" class="opacity-0" />

        <!-- Schlüssel-Symbole -->
        <div class="w-6 flex justify-center items-center gap-0.5">
          <KeyRound
            v-if="col.isPrimary"
            class="w-3.5 h-3.5 text-amber-600 fill-yellow-300"
            title="Primärschlüssel"
          />
          <KeyRound
            v-if="col.isForeign"
            class="w-3.5 h-3.5 text-slate-500"
            title="Fremdschlüssel"
          />
        </div>

        <!-- Spaltenname -->
        <span class="font-mono text-gray-800" :class="{ 'font-bold': col.isPrimary }">
          {{ col.name }}
        </span>

        <!-- Datentyp -->
        <span class="font-mono text-[10px] text-gray-400 uppercase ml-auto pl-4">
          {{ col.type }}
        </span>

        <!-- Diese Handles sind Punkte an denen man die Kanten anbringen kann (Rechte Seite) -->
        <Handle type="target" :id="`right-target-${col.name}`" position="right" class="opacity-0" />
        <Handle type="source" :id="`right-source-${col.name}`" position="right" class="opacity-0" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { Handle } from '@vue-flow/core'
import { KeyRound } from 'lucide-vue-next'

defineProps(['data'])
</script>
