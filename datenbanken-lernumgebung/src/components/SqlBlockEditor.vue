<template>
  <div class="flex h-full overflow-hidden bg-slate-50">
    <div class="w-1/4 bg-slate-50 flex flex-col h-full">      
      <draggable 
        v-model="paletteBlocks" 
        :group="{ name: 'sql-blocks', pull: 'clone', put: false }"
        :clone="cloneBlock"
        :sort="false" 
        item-key="id"
        class="flex-1 overflow-y-scroll p-4 flex flex-col gap-1.5"
      >
        <template #item="{ element }">
          <div 
            class="py-2 px-3 rounded-md cursor-grab font-medium border border-l-4 transition-transform hover:translate-x-2 duration-250 ease-in-out flex items-center justify-between gap-2.5 text-sm"
            :class="element.color"
          >
            <div class="flex items-center gap-2.5">
              <component :is="element.icon" class="w-4 h-4" />
              <span class="uppercase">{{ element.text }}</span>
            </div>
            
            <!-- Ein Hilfe-Icon für weitere Informationen über den Block -->
            <HoverCard :open-delay="400" :close-delay="100">
              <HoverCardTrigger as-child>
                <button 
                  type="button"
                  class="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded-full hover:bg-black/5 flex items-center justify-center shrink-0"
                  @click.stop
                  @mousedown.stop
                >
                  <CircleHelp class="w-4 h-4" />
                </button>
              </HoverCardTrigger>
              <HoverCardContent class="w-80 p-4 bg-white border border-slate-200 shadow-md">
                <div class="space-y-1.5">
                  <h4 class="text-sm font-semibold uppercase flex items-center gap-2">
                    <component :is="element.icon" class="w-4 h-4" />
                    {{ element.text }}
                  </h4>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                    {{ element.infoText }}
                  </p>
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>
        </template>
      </draggable>
    </div>

    <div class="w-3/4  flex flex-col h-full overflow-hidden">
      <div class="flex-1 overflow-y-auto relative bg-white rounded-bl-2xl">
        <div v-if="canvasBlocks.length === 0" class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0">
          <div class="bg-slate-100 p-4 rounded-full mb-3">
            <SquareDashedMousePointer class="w-8 h-8 text-slate-400" />
          </div>
          <h3 class="font-bold text-xl text-slate-400">Blöcke hierher ziehen</h3>
          <p class="text-slate-400 text-sm">Baue deine Abfrage per Drag & Drop</p>
        </div>

        <draggable 
          v-model="canvasBlocks" 
          :group="{ name: 'sql-blocks' }"
          item-key="id"
          class="min-h-full p-6 flex flex-col gap-1.5 z-10"
          ghost-class="ghost-block"
        >
          <template #item="{ element, index }">
            <div 
              class="py-3 px-3 rounded-md border border-l-4 relative flex items-center group cursor-move"
              :class="element.color"
            >
              <div class="w-30 flex items-center gap-3.5">
                <component :is="element.icon" class="w-4.5 h-4.5" />
                <span class="font-semibold uppercase">{{ element.text }}</span>
              </div>
              
              <div class="flex-none">
                <template v-if="element.type === BlockType.SELECT">
                  <Select
                  multiple v-model="element.selectedColumns"
                  @update:model-value="handleSelectionChange(element, $event)">
                    <SelectTrigger class="bg-white border-slate-200">
                      <SelectValue placeholder="Spalte(n) wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="*">*</SelectItem>
                      <SelectGroup v-for="group in availableColumns" :key="group.table">
                        <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{ group.table }}</SelectLabel>
                        <SelectItem v-for="column in group.columns" :key="group.table + '.' + column" :value="group.table + '.' + column">
                          {{ column }}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </template>
                <template v-else-if="element.type === BlockType.FROM">
                  <Select v-model="element.selectedTable">
                    <SelectTrigger class="bg-white border-slate-200">
                      <SelectValue placeholder="Tabelle wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem v-for="table in tableNames" :key="table" :value="table">
                          {{ table }}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </template>
                <template v-else-if="element.type === BlockType.WHERE">
                  <span class="text-sm opacity-60 italic ml-2">Einstellungen hier...</span>
                </template>
                <template v-else-if="element.type === BlockType.ORDER_BY">
                  <div class="flex items-center gap-2">
                    <Select v-model="element.selectedColumn">
                      <SelectTrigger class="bg-white border-slate-200">
                        <SelectValue placeholder="Spalte wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-if="availableColumns.length === 0" value="none" disabled>Füge zuerst einen FROM-Block hinzu und wähle eine Tabelle.</SelectItem>
                        <SelectGroup v-for="group in availableColumns" :key="group.table">
                          <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{ group.table }}</SelectLabel>
                          <SelectItem v-for="column in group.columns" :key="group.table + '.' + column" :value="group.table + '.' + column">
                            {{ column }}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Button
                      @click="element.isAsc = !element.isAsc"
                      variant="outline"
                      title="Sortierreihenfolge ändern">
                      <ArrowDownAZ v-if="element.isAsc"></ArrowDownAZ>
                      <ArrowDownZA v-if="!element.isAsc"></ArrowDownZA>
                    </Button>
                  </div>
                </template>
                <template v-else-if="element.type === BlockType.LIMIT">
                  <NumberField id="age" v-model="element.limitValue" :min="1" :max="100" class="w-28">
                    <NumberFieldContent class="bg-white border-slate-200 rounded-md">
                      <NumberFieldDecrement />
                      <NumberFieldInput />
                      <NumberFieldIncrement />
                    </NumberFieldContent>
                  </NumberField>
                </template>
                <template v-else-if="element.type === BlockType.JOIN">
                  <div class="flex flex-row gap-2">
                    <Select v-model="element.selectedTable">
                      <SelectTrigger class="bg-white border-slate-200">
                        <SelectValue placeholder="Tabelle wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem v-for="table in tableNames" :key="table" :value="table">
                            {{ table }}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <div class="flex flex-row gap-2 items-center">
                      <span class="font-semibold text-[15px]">ON</span>
                      <Select v-model="element.columnTable1">
                        <SelectTrigger class="bg-white border-slate-200">
                          <SelectValue placeholder="Spalte wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-if="availableColumns.length === 0" value="none" disabled>Füge zuerst einen FROM-Block hinzu und wähle eine Tabelle.</SelectItem>
                          <SelectGroup v-for="group in availableColumns" :key="group.table">
                            <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{ group.table }}</SelectLabel>
                            <SelectItem v-for="column in group.columns" :key="group.table + '.' + column" :value="group.table + '.' + column">
                              {{ column }}
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <span class="font-semibold">=</span>
                      <!-- Nur die Spalten der selektierten Tabelle aus dem Join block anzeigen -->
                      <Select v-model="element.columnTable2">
                        <SelectTrigger class="bg-white border-slate-200">
                          <SelectValue placeholder="Spalte wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup v-for="group in allColumnGroups" :key="group.table">
                            <SelectLabel v-if="group.table === element.selectedTable" class="text-s text-slate-400 font-semibold pt-4">{{ group.table }}</SelectLabel>
                            <SelectItem v-if="group.table === element.selectedTable" v-for="column in group.columns" :key="group.table + '.' + column" :value="group.table + '.' + column">
                              {{ column }}
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <span class="text-sm opacity-60 italic ml-2">Einstellungen hier...</span>
                </template>
              </div>
              
              <Button 
                @click="removeBlock(index)"
                variant="outline"
                size="sm"
                class="rounded-full shadow-none absolute top-1/2 -translate-y-1/2 right-3 opacity-0 group-hover:opacity-100 transition-all"
                title="Block löschen"
              >
                <X></X>
              </Button>
            </div>
          </template>
        </draggable>
      </div>

      <footer class="p-3 bg-slate-50 flex justify-end gap-1 shrink-0 border-t border-slate-100">
        <Button @click="emit('switch-mode')" variant="outline" title="Zu SQL wechseln">
          <code-xml class="w-4 h-4"></code-xml>
        </Button>
        <Button @click="runQuery" :disabled="isLoading || canvasBlocks.length === 0">
          <Spinner v-if="isLoading" />
          <template v-else>Abfrage ausführen</template>
        </Button>
      </footer>
    </div>

    <!-- Abfrageergebnisse Drawer -->
    <QueryResults :results="queryResult" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import draggable from 'vuedraggable';
import { Button } from './ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { schema } from '../lib/databaseSchema';
import { createBlock, SelectBlock, FromBlock, WhereBlock, OrderByBlock, LimitBlock, JoinBlock, BlockType } from '../models/SqlBlocks';
import { ArrowDownAZ, ArrowDownZA, Blocks, Camera, CameraIcon, CircleHelp, CodeXml, LucideChartNoAxesColumn, SquareDashedMousePointer, X } from 'lucide-vue-next';
import { NumberField, NumberFieldContent, NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput } from '@/components/ui/number-field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supabaseClient } from '../lib/supabase';
import QueryResults from './QueryResults.vue';
import { Spinner } from './ui/spinner';
import { toast } from 'vue-sonner';

const emit = defineEmits(['switch-mode']);

const queryResult = ref(null);
const queryError = ref(null);
const isLoading = ref(false);

const tableNames = Object.keys(schema);

// Wird aufgerufen, wenn sich die Selektion im Select-Element ändert.
const handleSelectionChange = (element, newSelection) => { 
  const oldSelection = element.oldSelection;
  
  // Wenn vorher nur * selektiert war und nun eine "normale" Spalte selektiert wurde, * entfernen
  if (oldSelection.includes('*') && oldSelection.length == 1 && newSelection.includes('*') && newSelection.length > 1) {
    newSelection = newSelection.filter(column => column !== '*');
  }
  // Wenn vorher "normale" Spalten selektiert waren und nun * selektiert wird, alle Spalten außer * entfernen
  else if (!oldSelection.includes('*') && newSelection.includes('*')) {
    newSelection = ['*'];
  }

  element.oldSelection = newSelection;
  element.selectedColumns = newSelection;
};

const paletteBlocks = ref([
  new SelectBlock(),
  new FromBlock(),
  new WhereBlock(),
  new JoinBlock(),
  new OrderByBlock(),
  new LimitBlock(),
]);

const canvasBlocks = ref([]);

class GroupedColumn {
  constructor(table) {
    this.table = table;
    this.columns = schema[table];
  }
}

const allColumnGroups = computed(() => {
  return Object.keys(schema).map(tableName => new GroupedColumn(tableName));
});

const availableColumns = computed(() => {
  const groups = [];
  const fromAndJoinBlocks = canvasBlocks.value.filter(block => block.type === BlockType.FROM || block.type === BlockType.JOIN);
  fromAndJoinBlocks.forEach(block => {
    const tableName = block.selectedTable;
    if (tableName && schema[tableName] && !groups.some(g => g.table === tableName)) {
      groups.push({
        table: tableName,
        columns: schema[tableName]
      });
    }
  });
  return groups;
});

const cloneBlock = (blockTemplate) => {
  return createBlock(blockTemplate.type);
};

const removeBlock = (index) => {
  canvasBlocks.value.splice(index, 1);
};

const generatedSql = computed(() => {
  if (canvasBlocks.value.length === 0) return '-- Ziehe Blöcke auf die Fläche --';
  const sqlString = canvasBlocks.value.map(block => block.toString()).join('\n');
  return sqlString + ';';
});

// Prüft, ob die Blöcke SELECT und FROM auf der Fläche vorhanden sind, da sie für eine gültige SQL-Abfrage zwingend notwendig sind.
function checkForSelectAndFromBlocks() {
  const hasSelect = canvasBlocks.value.some(block => block.type === BlockType.SELECT);
  const hasFrom = canvasBlocks.value.some(block => block.type === BlockType.FROM);

  if (!hasSelect || !hasFrom) {
    toast.dismiss();
    showValidationError('Fehlende Blöcke', 'Eine gültige SQL-Abfrage benötigt immer einen SELECT-Block und einen FROM-Block.');
    return false;
  }
  return true;
};

// Prüft, ob auf der Fläche doppelte Blöcke vorhanden sind, die nur einmal vorkommen dürfen (SELECT, FROM, WHERE, ORDER BY, LIMIT).
const checkForDuplicates = () => {
  const blockCounts = {};
  canvasBlocks.value.forEach(block => {
    blockCounts[block.type] = (blockCounts[block.type] || 0) + 1;
  });

  const singleOccurrenceTypes = [
    { type: BlockType.SELECT, label: 'SELECT' },
    { type: BlockType.FROM, label: 'FROM' },
    { type: BlockType.WHERE, label: 'WHERE' },
    { type: BlockType.ORDER_BY, label: 'ORDER BY' },
    { type: BlockType.LIMIT, label: 'LIMIT' }
  ];

  const duplicates = [];
  singleOccurrenceTypes.forEach(({ type, label }) => {
    if (blockCounts[type] > 1) {
      duplicates.push(label);
    }
  });

  if (duplicates.length > 0) {
    toast.dismiss();
    showValidationError('Doppelte Blöcke', `Du hast folgende Blöcke mehrfach auf die Fläche gezogen: ${duplicates.join(', ')}. Bitte verwende jeden dieser Blöcke nur einmal.`);
    return false;
  }
  return true;
};

// Prüft, ob die Blöcke in einer logischen Reihenfolge angeordnet sind.
const validateLogicalOrder = () => {
  const orderMap = {
    [BlockType.SELECT]: 1,
    [BlockType.FROM]: 2,
    [BlockType.JOIN]: 3,
    [BlockType.WHERE]: 4,
    [BlockType.ORDER_BY]: 5,
    [BlockType.LIMIT]: 6
  };

  const hints = {
    [BlockType.SELECT]: 'Der SELECT-Block muss immer ganz oben stehen.',
    [BlockType.FROM]: 'Der FROM-Block kommt direkt nach dem SELECT-Block.',
    [BlockType.JOIN]: 'Ein JOIN-Block kommt direkt nach dem FROM-Block (oder einem anderen JOIN-Block).',
    [BlockType.WHERE]: 'Der WHERE-Block kommt nach dem FROM-Block (und nach eventuellen JOIN-Blöcken).',
    [BlockType.ORDER_BY]: 'Der ORDER BY-Block kommt nach dem WHERE-Block (oder FROM/JOIN).',
    [BlockType.LIMIT]: 'Der LIMIT-Block muss ganz am Ende stehen.'
  };

  for (let i = 0; i < canvasBlocks.value.length - 1; i++) {
    const current = canvasBlocks.value[i];
    const next = canvasBlocks.value[i + 1];

    const currentOrder = orderMap[current.type] || 0;
    const nextOrder = orderMap[next.type] || 0;

    if (currentOrder > nextOrder) {
      toast.dismiss();
      showValidationError('Falsche Reihenfolge', `Der ${current.text}-Block darf nicht vor dem ${next.text}-Block stehen.\nTipp: ${hints[next.type]}`);
      return false;
    }
  }
  return true;
};

// Prüft, ob in den Blöcken die notwendigen Selektionen getroffen wurden (z.B. dass im FROM-Block eine Tabelle ausgewählt wurde).
const checkSelections = () => {
  // FROM-Blöcke prüfen
  const fromBlocks = canvasBlocks.value.filter(b => b.type === BlockType.FROM);
  for (const fromBlock of fromBlocks) {
    if (!fromBlock.selectedTable) {
      toast.dismiss();
      showValidationError('Fehlende Tabelle', 'Bitte wähle eine Tabelle im FROM-Block aus.');
      return false;
    }
  }

  // ORDER BY-Blöcke prüfen
  const orderByBlocks = canvasBlocks.value.filter(b => b.type === BlockType.ORDER_BY);
  for (const orderByBlock of orderByBlocks) {
    if (!orderByBlock.selectedColumn) {
      toast.dismiss();
      showValidationError('Fehlende Spalte', 'Bitte wähle eine Spalte im ORDER BY-Block aus.');
      return false;
    }
  }

  return true;
};

// Zeigt einen Validierungsfehler als Toast an.
function showValidationError(title, message) {
  toast.dismiss();
  toast(title, {
    description: message,
    duration: Infinity,
    class: '!bg-rose-100 !border-rose-200 !text-rose-900'
  });
}

// Übergeordnete Validierungsfunktion
const validateQuery = () => {
  if (canvasBlocks.value.length === 0) return false;

  if (!checkForSelectAndFromBlocks()) return false;
  if (!checkForDuplicates()) return false;
  if (!validateLogicalOrder()) return false;
  if (!checkSelections()) return false;

  return true;
};

// Führt die generierte SQL-Abfrage aus, nachdem sie validiert wurde.
const runQuery = async () => {
  if (!validateQuery()) {
    return;
  }

  toast.dismiss();
  isLoading.value = true;
  queryError.value = null;
  queryResult.value = null;

  try {
    const { data, error } = await supabaseClient.rpc('execute_sql', {
      query_text: generatedSql.value,
    });
    if (error) throw error;
    queryResult.value = data;
  } catch (error) {
    queryError.value = error;
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.ghost-block {
  background-color: #f8fafc !important;
  border: 2px dashed #cbd5e1 !important;
}
</style>