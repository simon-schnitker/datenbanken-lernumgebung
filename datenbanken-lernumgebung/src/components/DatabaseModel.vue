<template>
  <div class="h-[800px] w-full border border-gray-200 rounded-xl overflow-hidden bg-gray-50 shadow-inner relative">

    <!-- Button, um die Ansicht auf die Tabellen zu zentrieren -->
    <div class="absolute top-4 right-4 z-10">
        <Button variant="outline" @click="resetView">Zentrieren</Button>
    </div>

    <!-- Canvas, um das EER-Modell darzustellen, Scrollen zum Zoomen, Ziehen zum Verschieben -->
    <VueFlow 
      :nodes="nodes"
      :edges="edges" 
      :fit-view-on-init="true"
      :min-zoom="0.4"
      :max-zoom="2"
      :nodes-draggable="false"
      class="vue-flow-wrapper"
    >
      <Background pattern-color="var(--color-slate-700)" :gap="20" />

      <!-- Node-Template für die Tabellen -->
      <template #node-table="props">
        <TableNode :data="props.data" />
      </template>
    </VueFlow>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { VueFlow, useVueFlow } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import TableNode from './TableNode.vue';

import '@vue-flow/core/dist/style.css';
import '@vue-flow/core/dist/theme-default.css';
import Button from './ui/button/Button.vue';

const { fitView, onPaneReady } = useVueFlow();

// Setzt die Ansicht auf die Tabellen zurück.
const resetView = () => {
  fitView({ padding: 0.2, duration: 800 }); 
};

// Automatisch zentrieren, wenn das Pane geladen ist
onPaneReady(() => {
    fitView({ padding: 0.2 });
});

// Definiert die Tabellen und deren Positionen.
const nodes = ref([
  {
    id: 'table-follower',
    type: 'table',
    position: { x: 0, y: 350 },
    data: {
      tableName: 'Follower',
      headerColor: 'bg-olive-500',
      columns: [
        { name: 'folger_id', type: 'INT', isPrimary: true, isForeign: true },
        { name: 'gefolgter_id', type: 'INT', isPrimary: true, isForeign: true }
      ]
    }
  },
  {
    id: 'table-nutzer',
    type: 'table',
    position: { x: 350, y: 250 },
    data: {
      tableName: 'Nutzer',
      headerColor: 'bg-blue-500',
      columns: [
        { name: 'id', type: 'INT', isPrimary: true },
        { name: 'nutzername', type: 'VARCHAR' },
        { name: 'name', type: 'VARCHAR' },
        { name: 'passwort', type: 'VARCHAR' },
        { name: 'registriert_am', type: 'TIMESTAMP' },
        { name: 'bio', type: 'TEXT' }
      ]
    }
  },
  {
    id: 'table-likes',
    type: 'table',
    position: { x: 750, y: 100 },
    data: {
      tableName: 'Likes',
      headerColor: 'bg-rose-400',
      columns: [
        { name: 'nutzer_id', type: 'INT', isPrimary: true, isForeign: true },
        { name: 'beitrag_id', type: 'INT', isPrimary: true, isForeign: true }
      ]
    }
  },
  {
    id: 'table-posts',
    type: 'table',
    position: { x: 1150, y: 250 },
    data: {
      tableName: 'Beiträge',
      headerColor: 'bg-teal-500',
      columns: [
        { name: 'id', type: 'INT', isPrimary: true },
        { name: 'nutzer_id', type: 'INT', isForeign: true },
        { name: 'inhalt', type: 'TEXT' },
        { name: 'erstellt_am', type: 'TIMESTAMP' }
      ]
    }
  },
  {
    id: 'table-kommentare',
    type: 'table',
    position: { x: 750, y: 400 },
    data: {
      tableName: 'Kommentare',
      headerColor: 'bg-mauve-500',
      columns: [
        { name: 'id', type: 'INT', isPrimary: true },
        { name: 'nutzer_id', type: 'INT', isForeign: true },
        { name: 'beitrag_id', type: 'INT', isForeign: true },
        { name: 'erstellt_am', type: 'TIMESTAMP' },
        { name: 'inhalt', type: 'TEXT' }
      ]
    }
  }
]);

// Erstellt eine Kante zwischen zwei Tabellen.
// id: Eindeutiger Bezeichner für die Kante.
// sourceTable: Name der Quelltabelle.
// sourceColumn: Name der Quellspalte.
// sourceSide: Seite der Quelltabelle, an der die Kante angebracht wird (left/right).
// targetTable: Name der Zieltablle.
// targetColumn: Name der Zielspalte.
// targetSide: Seite der Zieltablle, an der die Kante angebracht wird (left/right).
const createEdge = (id, sourceTable, sourceColumn, sourceSide, targetTable, targetColumn, targetSide) => ({
  id: id,
  source: `table-${sourceTable}`,
  sourceHandle: `${sourceSide}-source-${sourceColumn}`,
  target: `table-${targetTable}`,
  targetHandle: `${targetSide}-target-${targetColumn}`,
  animated: true,
  style: { stroke: 'var(--color-slate-500)', strokeWidth: 2, strokeDasharray: '5 5' },
  type: 'default',
});

// Erstellt die Kanten zwischen den Tabellen.
const edges = ref([
  // Follower -> Nutzer (Fremdschlüssel folger_id/gefolgter_id in Follower ist Source, Primärschlüssel id in Nutzer ist Target)
  createEdge('e-follower-nutzer1', 'follower', 'folger_id', 'right', 'nutzer', 'id', 'left'),
  createEdge('e-follower-nutzer2', 'follower', 'gefolgter_id', 'right', 'nutzer', 'id', 'left'),
  
  // Likes -> Nutzer (Fremdschlüssel nutzer_id in Likes ist Source, Primärschlüssel id in Nutzer ist Target)
  createEdge('e-nutzer-likes', 'likes', 'nutzer_id', 'left', 'nutzer', 'id', 'right'),
  
  // Beiträge -> Nutzer (Fremdschlüssel nutzer_id in Beiträge ist Source, Primärschlüssel id in Nutzer ist Target)
  createEdge('e-nutzer-posts', 'posts', 'nutzer_id', 'left', 'nutzer', 'id', 'right'),
  
  // Kommentare -> Nutzer (Fremdschlüssel nutzer_id in Kommentare ist Source, Primärschlüssel id in Nutzer ist Target)
  createEdge('e-nutzer-kommentare', 'kommentare', 'nutzer_id', 'left', 'nutzer', 'id', 'right'),
  
  // Likes -> Beiträge (Fremdschlüssel beitrag_id in Likes ist Source, Primärschlüssel id in Beiträge ist Target)
  createEdge('e-posts-likes', 'likes', 'beitrag_id', 'right', 'posts', 'id', 'left'),

  // Kommentare -> Beiträge (Fremdschlüssel beitrag_id in Kommentare ist Source, Primärschlüssel id in Beiträge ist Target)
  createEdge('e-posts-kommentare', 'kommentare', 'beitrag_id', 'right', 'posts', 'id', 'left')
]);
</script>

<style>
</style>