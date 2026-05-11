<template>
  <div class="flex h-[600px] border rounded-xl overflow-hidden bg-white">
    
    <div class="w-1/4 bg-gray-50 border-r p-4 flex flex-col gap-3">
      <h3 class="font-bold text-gray-700 mb-2">Blöcke</h3>
      
      <draggable 
        v-model="paletteBlocks" 
        :group="{ name: 'sql-blocks', pull: 'clone', put: false }"
        :clone="cloneBlock"
        :sort="false" 
        item-key="id"
      >
        <template #item="{ element }">
          <div 
            class="p-3 border rounded cursor-grab shadow-sm font-mono font-bold mb-2 transition-transform hover:scale-105"
            :class="getColorClass(element.type)"
          >
            {{ element.text }}
          </div>
        </template>
      </draggable>
    </div>

    <div class="w-3/4 bg-gray-100 p-6 flex flex-col relative">
      <h3 class="font-bold text-gray-700 mb-4">Deine Abfrage</h3>

      <draggable 
        v-model="canvasBlocks" 
        :group="{ name: 'sql-blocks' }"
        item-key="id"
        class="flex-1 pb-32 flex flex-col gap-2 overflow-y-auto"
        ghost-class="opacity-50"
      >
        <template #item="{ element, index }">
          <div 
            class="p-4 border rounded shadow-sm relative flex items-center gap-4 group"
            :class="getColorClass(element.type)"
          >
            <span class="font-mono font-bold text-lg">{{ element.text }}</span>
            
            <div class="flex-1">
                  <template v-if="element.type === BlockType.FROM">
                    <select 
                      v-model="element.selectedTable" 
                      class="px-2 py-1 ml-2 rounded border border-green-400 bg-white text-sm font-mono text-green-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option :value="null" disabled>-- Tabelle wählen --</option>
                      
                      <option v-for="table in tableNames" :key="table" :value="table">
                        {{ table }}
                      </option>
                    </select>
                  </template>

                  <template v-else-if="element.type === BlockType.ORDER_BY">
                    <div class="flex items-center gap-2 ml-2">
                      <select 
                        v-model="element.selectedColumn" 
                        class="px-2 py-1 rounded border border-orange-400 bg-white text-sm font-mono text-orange-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option :value="null" disabled>-- Spalte wählen --</option>
                        
                        <option v-if="availableColumns.length === 0" disabled value="">
                          (Zuerst Tabelle im FROM-Block wählen)
                        </option>
                        
                        <option v-for="col in availableColumns" :key="col" :value="col">
                          {{ col }}
                        </option>
                      </select>

                      <button 
                        @click="element.isAsc = !element.isAsc"
                        class="bg-orange-200 border-orange-400 text-orange-800 hover:bg-orange-300 px-3 py-1 font-bold text-xs rounded border transition-colors focus:outline-none"
                      >
                        {{ element.isAsc ? 'ASC' : 'DESC' }}
                      </button>
                    </div>
                  </template>

                  <template v-else-if="element.type === BlockType.LIMIT">
                    <div class="flex items-center gap-2 ml-2">
                      <input 
                        type="number" 
                        v-model="element.limitValue"
                        min="1"
                        class="w-20 px-2 py-1 rounded border border-slate-400 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                      />
                    </div>
                  </template>
                  
                  <template v-else>
                    <span class="text-sm opacity-70 italic ml-2">
                      (Einstellungen für {{ element.text }})
                    </span>
                  </template>
                </div>
            
            <button 
              @click="removeBlock(index)"
              class="absolute top-2 right-2 bg-white opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity p-1"
              title="Block löschen"
            >
              ✖
            </button>
          </div>
        </template>
      </draggable>

      <div class="absolute bottom-6 left-6 right-6 p-4 bg-gray-800 text-green-400 font-mono text-sm rounded border border-gray-700">
        <div class="text-gray-400 text-xs mb-2 uppercase tracking-wider">Generierter SQL-Code:</div>
        <div class="whitespace-pre-wrap">{{ generatedSql }}</div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import draggable from 'vuedraggable';
import { schema } from '../lib/databaseSchema';
import { createBlock, SelectBlock, FromBlock, WhereBlock, OrderByBlock, LimitBlock, BlockType } from '../models/SqlBlocks';
const tableNames = Object.keys(schema);

// Gibt jedem Block eine Farbe, je nach Typ.
const getColorClass = (type) => {
  switch (type) {
    case BlockType.SELECT:
      return 'bg-blue-100 border-blue-300 text-blue-800';
    case BlockType.FROM:
      return 'bg-green-100 border-green-300 text-green-800';
    case BlockType.WHERE:
      return 'bg-yellow-100 border-yellow-300 text-yellow-800';
    case BlockType.ORDER_BY:
      return 'bg-orange-100 border-orange-300 text-orange-900';
    case BlockType.LIMIT:
      return 'bg-slate-200 border-slate-400 text-slate-800';
    default:
      return 'bg-gray-100 border-gray-300 text-gray-800';
  }
};

// Die Palette enthält Dummy-Instanzen, damit die Vorlagen ihren Text und Typ kennen
const paletteBlocks = ref([
  new SelectBlock(),
  new FromBlock(),
  new WhereBlock(),
  new OrderByBlock(),
  new LimitBlock()
]);

// Die echte Arbeitsfläche
const canvasBlocks = ref([]);

// Lauscht darauf, wenn sich die Gegenenheiten im Canvas ändern.
// Sucht alle aktiven FROM-Blöcke und holt sich die passenden Spalten aus dem Schema
const availableColumns = computed(() => {
  let columns = [];
  const fromBlocks = canvasBlocks.value.filter(block => block.type === BlockType.FROM);

  fromBlocks.forEach(block => {
    if (block.selectedTable && schema[block.selectedTable]) {
      columns.push(...schema[block.selectedTable]); 
    }
  });
  
  // Duplikate entfernen (falls vorhanden durch doppelte From-Blöcke oder Joins)
  return [...new Set(columns)];
});

// Wird aufgerufen, wenn ein Block von links nach rechts gezogen wird
const cloneBlock = (blockTemplate) => {
  return createBlock(blockTemplate.type);
};

// Löscht einen Block aus der Arbeitsfläche
const removeBlock = (index) => {
  canvasBlocks.value.splice(index, 1);
};

// Geht durch alle Blöcke auf der Fläche und ruft deren toString() Methode auf,
// um den SQL-Code zu generieren.
const generatedSql = computed(() => {
  if (canvasBlocks.value.length === 0) return '-- Ziehe Blöcke auf die Fläche --';
  
  const sqlString = canvasBlocks.value
    .map(block => block.toString())
    .join('\n');
    
  return sqlString + ';';
});
</script>

<style scoped>
/* Das Aussehen des Blocks, während man ihn gerade zieht */
.opacity-50 {
  opacity: 0.5;
  background-color: #f8fafc;
  border: 2px dashed #cbd5e1;
}
</style>