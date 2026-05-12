<template>
  <div class="bg-white rounded-2xl shadow-xl min-w-[220px] overflow-hidden">
    <!-- Header der Tabelle -->
    <div 
    class="text-white font-bold px-4 py-2 text-center text-sm uppercase"
    :class="data.headerColor">
      {{ data.tableName }}
    </div>

    <!-- Spalten der Tabelle -->
    <div class="py-1">
      <div 
        v-for="col in data.columns" 
        :key="col.name"
        class="px-3 py-1.5 text-sm flex items-center gap-2"
      >
        <!-- Diese Handles sind Punkte an denen man die Kanten anbringen kann (Linke Seite) -->
        <Handle type="target" :id="`left-target-${col.name}`" position="left" class="opacity-0" />
        <Handle type="source" :id="`left-source-${col.name}`" position="left" class="opacity-0" />
        
        <!-- Schlüssel-Symbole -->
        <div class="w-5 flex justify-center">
          <span v-if="col.isPrimary" class="text-xs" title="Primärschlüssel">🔑</span>
          <span v-else-if="col.isForeign" class="text-xs" title="Fremdschlüssel">🗝️</span>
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
import { Handle } from '@vue-flow/core';

defineProps(['data']);
</script>