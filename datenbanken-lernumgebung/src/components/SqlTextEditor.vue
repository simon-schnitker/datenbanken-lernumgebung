<template>
  <div class="w-full mx-auto relative">
    <codemirror
      v-model="currentQuery"
      placeholder="Schreibe deine SQL-Abfrage hier..."
      :autofocus="true"
      :indent-with-tab="true"
      :tab-size="2"
      :extensions="extensions"
    />

    <button @click="runQuery" :disabled="isLoading">
      {{ isLoading ? 'Abfrage wird ausgeführt...' : 'Abfrage ausführen' }}
    </button>

    <!-- NEU: Das Bottom Sheet -->
    <QueryResults :results="queryResult" />
  </div>
</template>

<script setup>
import { Codemirror } from 'vue-codemirror'
import { ref } from 'vue'
import { PostgreSQL, sql } from '@codemirror/lang-sql'
import { supabaseClient } from '../lib/supabase'
import QueryResults from './QueryResults.vue'

const shema = {
  Nutzer: ['id', 'nutzername', 'name', 'passwort', 'registriert_am', 'bio', 'ist_admin'],
  Beiträge: ['id', 'nutzer_id', 'inhtalt', 'erstellt_am'],
  Kommentare: ['id', 'nutzer_id', 'beitrag_id', 'erstellt_am', 'inhalt'],
  Likes: ['id', 'nutzer_id', 'beitrag_id'],
  Follower: ['id', 'folger_id', 'gefolgter_id'],
}

const extensions = [
  sql({
    dialect: PostgreSQL,
    schema: shema,
  }),
]

const currentQuery = ref('SELECT * FROM Nutzer;')
const queryResult = ref(null)
const queryError = ref(null)
const isLoading = ref(false)
const isSheetOpen = ref(false)

// Führt die SQL-Abfrage aus, indem ein RPC-Call an die Supabase-Funktion 'execute_sql' gesendet wird.
const runQuery = async () => {
  isLoading.value = true
  queryError.value = null
  queryResult.value = null
  isSheetOpen.value = false

  try {
    const { data, error } = await supabaseClient.rpc('execute_sql', {
      query_text: currentQuery.value,
    })
    queryResult.value = data
    if (data && data.length > 0) {
      isSheetOpen.value = true
    }
  } catch (error) {
    queryError.value = error
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.sql-editor {
  border-radius: 16px;
  text-align: left;
  min-height: 200px;
  overflow: hidden;
}

/* Editor-Bereich */
:deep(.cm-editor) {
  height: 220px;
  background-color: white;
  font-size: 15px;
  padding: 6px;
}

/* Zeilennummern */
:deep(.cm-gutters) {
  background-color: white;
  color: black;
  border-right: none;
  padding-right: 12px;
}

/* Autovervollständigungs-Popup */
:deep(.cm-tooltip-autocomplete) {
  border-radius: 8px;
  border: 2px solid var(--color-gray-200);
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  overflow: hidden;
  padding: 6px;
}

/* Das aktuell ausgewählte Wort im Popup */
:deep(.cm-tooltip-autocomplete > ul > li[aria-selected]) {
  background-color: var(--color-primary);
  color: white;
  padding: 4px;
  border-radius: 8px;
}

/* Aktive Zeile im Editor */
:deep(.cm-activeLine) {
  background-color: transparent;
}

/* Aktive Zeile in der Zeilennummern-Spalte */
:deep(.cm-activeLineGutter) {
  background-color: transparent;
}

/* Cursor */
:deep(.cm-cursor) {
  border-left: 2px solid black;
}
</style>
