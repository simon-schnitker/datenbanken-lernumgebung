<template>
  <div class="flex h-full overflow-hidden bg-slate-50">
    <div class="w-[300px] bg-slate-50 flex flex-col h-full">
      <draggable
        v-model="paletteBlocks"
        :group="{ name: 'sql-blocks', pull: 'clone', put: false }"
        :clone="cloneBlock"
        :sort="false"
        item-key="id"
        class="flex-1 overflow-y-auto p-5 flex flex-col gap-1.5"
      >
        <template #item="{ element }">
          <div
            class="py-2.5 px-3 rounded-md cursor-grab font-medium border border-l-4 transition-transform hover:translate-x-2 duration-250 ease-in-out flex items-center justify-between gap-2.5 text-sm"
            :class="element.color"
          >
            <div class="flex items-center gap-3.5">
              <component :is="element.icon" class="w-5 h-5" />
              <span class="uppercase font-semibold">{{ element.text }}</span>
            </div>

            <!-- Ein Hilfe-Icon für weitere Informationen über den Block -->
            <HoverCard :open-delay="400" :close-delay="100">
              <HoverCardTrigger as-child>
                <button
                  type="button"
                  class="text-slate-900 transition-colors p-0.5 rounded-full hover:bg-black/8 flex items-center justify-center shrink-0"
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

    <div class="w-full flex flex-col h-full overflow-hidden">
      <div
        class="flex-1 overflow-y-auto relative bg-white border-l border-b border-slate-100 rounded-bl-4xl"
      >
        <div
          v-if="canvasBlocks.length === 0"
          class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0"
        >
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
          class="min-h-full p-5 flex flex-col gap-1.5 z-10"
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
                    multiple
                    v-model="element.selectedColumns"
                    @update:model-value="handleSelectionChange(element, $event)"
                  >
                    <SelectTrigger class="bg-white border-slate-200">
                      <span
                        v-if="element.selectedColumns && element.selectedColumns.length > 0"
                        class="text-sm"
                      >
                        {{ element.selectedColumns.map((col) => col.split('.').pop()).join(', ') }}
                      </span>
                      <SelectValue v-else placeholder="Spalte(n) wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="*">
                        <span class="flex items-center gap-1 text-slate-950 font-semibold">
                          <span>*</span>
                          <span class="text-[11px] text-slate-400 font-normal ml-1"
                            >(alle Spalten)</span
                          >
                        </span>
                      </SelectItem>
                      <SelectGroup v-for="group in availableColumns" :key="group.table">
                        <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{
                          group.table
                        }}</SelectLabel>
                        <SelectItem
                          v-for="column in group.columns"
                          :key="group.table + '.' + column.name"
                          :value="group.table + '.' + column.name"
                        >
                          {{ column.name }}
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
                  <div class="flex items-center gap-2 flex-wrap">
                    <!-- Spalten-Auswahl -->
                    <Select
                      :model-value="
                        element.selectedColumn ? element.selectedColumn.name : undefined
                      "
                      @update:model-value="(val) => handleWhereColumnChange(element, val)"
                    >
                      <SelectTrigger class="bg-white border-slate-200 min-w-[150px]">
                        <SelectValue placeholder="Spalte wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-if="availableColumns.length === 0" value="none" disabled>
                          Füge zuerst einen FROM-Block hinzu und wähle eine Tabelle.
                        </SelectItem>
                        <SelectGroup v-for="group in availableColumns" :key="group.table">
                          <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{
                            group.table
                          }}</SelectLabel>
                          <SelectItem
                            v-for="column in group.columns"
                            :key="group.table + '.' + column.name"
                            :value="group.table + '.' + column.name"
                          >
                            {{ column.name }}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>

                    <!-- Operator-Auswahl (nur wenn Spalte ausgewählt ist) -->
                    <template v-if="element.selectedColumn">
                      <Select v-model="element.selectedOperator">
                        <SelectTrigger class="bg-white border-slate-200 min-w-[70px]">
                          <span v-if="element.selectedOperator" class="text-sm">
                            {{ element.selectedOperator }}
                          </span>
                          <SelectValue v-else placeholder="Operator" />
                        </SelectTrigger>
                        <SelectContent>
                          <template
                            v-if="
                              element.selectedColumn.type === 'integer' ||
                              element.selectedColumn.type === 'timestamp'
                            "
                          >
                            <SelectItem value="=">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>=</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(gleich)</span
                                >
                              </span>
                            </SelectItem>
                            <SelectItem value="<">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>&lt;</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(kleiner)</span
                                >
                              </span>
                            </SelectItem>
                            <SelectItem value=">">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>&gt;</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(größer)</span
                                >
                              </span>
                            </SelectItem>
                            <SelectItem value="<=">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>&lt;=</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(kleiner oder gleich)</span
                                >
                              </span>
                            </SelectItem>
                            <SelectItem value=">=">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>&gt;=</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(größer oder gleich)</span
                                >
                              </span>
                            </SelectItem>
                          </template>
                          <template
                            v-else-if="
                              element.selectedColumn.type === 'varchar' ||
                              element.selectedColumn.type === 'text'
                            "
                          >
                            <SelectItem value="=">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>=</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(gleich)</span
                                >
                              </span>
                            </SelectItem>
                            <SelectItem value="LIKE">
                              <span class="flex items-center gap-1 text-slate-950 font-semibold">
                                <span>LIKE</span>
                                <span class="text-[11px] text-slate-400 font-normal ml-1"
                                  >(ähnlich)</span
                                >
                              </span>
                            </SelectItem>
                          </template>
                        </SelectContent>
                      </Select>

                      <!-- Wert-Eingabe (Textfeld oder CalendarPicker) -->
                      <!-- varchar oder text: normales Textfeld -->
                      <template
                        v-if="
                          element.selectedColumn.type === 'varchar' ||
                          element.selectedColumn.type === 'text'
                        "
                      >
                        <Input
                          type="text"
                          v-model="element.selectedValue"
                          placeholder="Wert eingeben"
                          class="bg-white border-slate-200 w-40 h-9"
                        />
                      </template>

                      <!-- integer: Textfeld, wo nur Zahlen eingegeben werden können -->
                      <template v-else-if="element.selectedColumn.type === 'integer'">
                        <Input
                          type="text"
                          v-model="element.selectedValue"
                          @input="
                            element.selectedValue = element.selectedValue.replace(/[^0-9-]/g, '')
                          "
                          placeholder="Zahl eingeben"
                          class="bg-white border-slate-200 w-40 h-9"
                        />
                      </template>

                      <!-- timestamp: CalendarPicker -->
                      <template v-else-if="element.selectedColumn.type === 'timestamp'">
                        <Popover v-slot="{ close }">
                          <PopoverTrigger as-child>
                            <Button
                              variant="outline"
                              class="w-48 justify-between font-normal bg-white border-slate-200 h-9"
                            >
                              {{
                                element.selectedValue
                                  ? formatDateString(element.selectedValue)
                                  : 'Datum wählen'
                              }}
                              <ChevronDown class="w-4 h-4 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent class="w-auto overflow-hidden p-0" align="start">
                            <Calendar
                              :model-value="getCalendarValue(element.selectedValue)"
                              layout="month-and-year"
                              @update:model-value="
                                (value) => {
                                  if (value) {
                                    element.selectedValue = value.toString()
                                    close()
                                  }
                                }
                              "
                            />
                          </PopoverContent>
                        </Popover>
                      </template>
                    </template>
                  </div>
                </template>
                <template v-else-if="element.type === BlockType.ORDER_BY">
                  <div class="flex items-center gap-2">
                    <Select v-model="element.selectedColumn">
                      <SelectTrigger class="bg-white border-slate-200">
                        <SelectValue placeholder="Spalte wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-if="availableColumns.length === 0" value="none" disabled
                          >Füge zuerst einen FROM-Block hinzu und wähle eine Tabelle.</SelectItem
                        >
                        <SelectGroup v-for="group in availableColumns" :key="group.table">
                          <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{
                            group.table
                          }}</SelectLabel>
                          <SelectItem
                            v-for="column in group.columns"
                            :key="group.table + '.' + column.name"
                            :value="group.table + '.' + column.name"
                          >
                            {{ column.name }}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Button
                      @click="element.isAsc = !element.isAsc"
                      variant="outline"
                      title="Sortierreihenfolge ändern"
                    >
                      <ArrowDownAZ v-if="element.isAsc"></ArrowDownAZ>
                      <p class="text-sm font-medium" v-if="element.isAsc">ASC</p>
                      <ArrowDownZA v-if="!element.isAsc"></ArrowDownZA>
                      <p v-if="!element.isAsc">DESC</p>
                    </Button>
                  </div>
                </template>
                <template v-else-if="element.type === BlockType.LIMIT">
                  <NumberField
                    id="age"
                    v-model="element.limitValue"
                    :min="1"
                    :max="100"
                    class="w-28"
                  >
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
                    <div v-if="element.selectedTable" class="flex flex-row gap-2 items-center">
                      <span class="font-semibold text-[15px]">ON</span>

                      <!-- Spalten der selektierten Tabelle aus dem JOIN-Block -->
                      <Select v-model="element.columnTable2">
                        <SelectTrigger class="bg-white border-slate-200">
                          <span v-if="element.columnTable2" class="text-sm">
                            {{ element.columnTable2 }}
                          </span>
                          <SelectValue v-else placeholder="Spalte wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{
                              element.selectedTable
                            }}</SelectLabel>
                            <SelectItem
                              v-for="column in getColumnsForTable(element.selectedTable)"
                              :key="element.selectedTable + '.' + column.name"
                              :value="element.selectedTable + '.' + column.name"
                            >
                              {{ column.name }}
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      <span class="font-semibold">=</span>

                      <!-- Spalten der Tabellen aus den FROM-Blöcken -->
                      <Select
                        v-model="element.columnTable1"
                        :disabled="availableFromColumns.length === 0"
                      >
                        <SelectTrigger class="bg-white border-slate-200">
                          <span v-if="element.columnTable1" class="text-sm">
                            {{ element.columnTable1 }}
                          </span>
                          <SelectValue
                            v-else
                            :placeholder="
                              availableFromColumns.length > 0
                                ? 'Spalte wählen'
                                : 'Füge zuerst einen FROM-Block hinzu.'
                            "
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-if="availableFromColumns.length === 0" value="none" disabled
                            >Füge zuerst einen FROM-Block hinzu.</SelectItem
                          >
                          <SelectGroup v-for="group in availableFromColumns" :key="group.table">
                            <SelectLabel class="text-s text-slate-400 font-semibold pt-4">{{
                              group.table
                            }}</SelectLabel>
                            <SelectItem
                              v-for="column in group.columns"
                              :key="group.table + '.' + column.name"
                              :value="group.table + '.' + column.name"
                            >
                              {{ column.name }}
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

      <footer class="p-3 bg-slate-50 flex justify-end gap-1 shrink-0">
        <Button
          v-show="false"
          @click="emit('switch-mode')"
          variant="outline"
          title="Zu SQL wechseln"
        >
          <code-xml class="w-4 h-4"></code-xml>
        </Button>
        <Button @click="runQuery" :disabled="isLoading || canvasBlocks.length === 0">
          <Spinner v-if="isLoading" />
          <template v-else>Abfrage ausführen</template>
        </Button>
      </footer>
    </div>

    <!-- Abfrageergebnisse Drawer -->
    <QueryResults :results="queryResult" :sql="generatedSql" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import draggable from 'vuedraggable'
import { Button } from './ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { schema, Column } from '../lib/databaseSchema'
import {
  createBlock,
  SelectBlock,
  FromBlock,
  WhereBlock,
  OrderByBlock,
  LimitBlock,
  JoinBlock,
  BlockType,
} from '../models/SqlBlocks'
import {
  ArrowDownAZ,
  ArrowDownZA,
  CircleHelp,
  CodeXml,
  SquareDashedMousePointer,
  X,
  ChevronDown,
} from 'lucide-vue-next'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Calendar } from './ui/calendar'
import { getLocalTimeZone, today, parseDate } from '@internationalized/date'
import { supabaseClient } from '../lib/supabase'
import QueryResults from './QueryResults.vue'
import { Spinner } from './ui/spinner'
import { toast } from 'vue-sonner'
import { useLearningStore } from '../stores/learningStore'

const emit = defineEmits(['switch-mode'])

const learningStore = useLearningStore()

const queryResult = ref(null)
const queryError = ref(null)
const isLoading = ref(false)

const tableNames = Object.keys(schema)

// Wird aufgerufen, wenn sich die Selektion im Select-Element ändert.
const handleSelectionChange = (element, newSelection) => {
  const oldSelection = element.oldSelection

  // Wenn vorher nur * selektiert war und nun eine "normale" Spalte selektiert wurde, * entfernen
  if (
    oldSelection.includes('*') &&
    oldSelection.length == 1 &&
    newSelection.includes('*') &&
    newSelection.length > 1
  ) {
    newSelection = newSelection.filter((column) => column !== '*')
  }
  // Wenn vorher "normale" Spalten selektiert waren und nun * selektiert wird, alle Spalten außer * entfernen
  else if (!oldSelection.includes('*') && newSelection.includes('*')) {
    newSelection = ['*']
  }

  element.oldSelection = newSelection
  element.selectedColumns = newSelection
}

const calendarValueCache = new Map()
const getCalendarValue = (val) => {
  const key = val || today(getLocalTimeZone()).toString()
  if (calendarValueCache.has(key)) {
    return calendarValueCache.get(key)
  }
  try {
    const parsed = parseDate(key)
    calendarValueCache.set(key, parsed)
    return parsed
  } catch {
    const fallback = today(getLocalTimeZone())
    calendarValueCache.set(key, fallback)
    return fallback
  }
}

const formatDateString = (val) => {
  if (!val) return ''
  try {
    const dateValue = parseDate(val)
    return dateValue.toDate(getLocalTimeZone()).toLocaleDateString('de-DE')
  } catch {
    return val
  }
}

const getColumnsForTable = (tableName) => {
  if (!tableName) return []
  return schema[tableName] || []
}

const handleWhereColumnChange = (element, qualifiedName) => {
  if (!qualifiedName || qualifiedName === 'none') {
    element.selectedColumn = null
    element.selectedOperator = null
    element.selectedValue = ''
    return
  }
  const [tableName, colName] = qualifiedName.split('.')
  const colObj = schema[tableName]?.find((c) => c.name === colName)
  if (colObj) {
    element.selectedColumn = new Column(qualifiedName, colObj.type)
    element.selectedOperator = '='
    if (colObj.type === 'integer') {
      element.selectedValue = '0'
    } else if (colObj.type === 'timestamp') {
      element.selectedValue = today(getLocalTimeZone()).toString()
    } else {
      element.selectedValue = ''
    }
  } else {
    element.selectedColumn = null
    element.selectedOperator = null
    element.selectedValue = ''
  }
}

const paletteBlocks = ref([
  new SelectBlock(),
  new FromBlock(),
  new JoinBlock(),
  new WhereBlock(),
  new OrderByBlock(),
  new LimitBlock(),
])

const canvasBlocks = computed({
  get: () => learningStore.canvasBlocks,
  set: (val) => {
    learningStore.canvasBlocks = val
  },
})

const availableColumns = computed(() => {
  const groups = []
  const fromAndJoinBlocks = canvasBlocks.value.filter(
    (block) => block.type === BlockType.FROM || block.type === BlockType.JOIN,
  )
  fromAndJoinBlocks.forEach((block) => {
    const tableName = block.selectedTable
    if (tableName && schema[tableName] && !groups.some((g) => g.table === tableName)) {
      groups.push({
        table: tableName,
        columns: schema[tableName],
      })
    }
  })
  return groups
})

const availableFromColumns = computed(() => {
  const groups = []
  const fromBlocks = canvasBlocks.value.filter((block) => block.type === BlockType.FROM)
  fromBlocks.forEach((block) => {
    const tableName = block.selectedTable
    if (tableName && schema[tableName] && !groups.some((g) => g.table === tableName)) {
      groups.push({
        table: tableName,
        columns: schema[tableName],
      })
    }
  })
  return groups
})

// Wenn sich die verfügbaren Spalten ändern (z.B. durch Hinzufügen/Ändern eines FROM-Blocks), überprüfen wir alle Blöcke auf der Fläche und entfernen ungültige Spaltenselektionen.
watch(
  availableColumns,
  (newGroups) => {
    const validColumns = new Set()
    newGroups.forEach((group) => {
      group.columns.forEach((col) => {
        validColumns.add(`${group.table}.${col.name}`)
      })
    })

    canvasBlocks.value.forEach((block) => {
      if (block.type === BlockType.SELECT) {
        let filtered = block.selectedColumns.filter((col) => col === '*' || validColumns.has(col))
        if (filtered.length === 0 || (filtered.length === 1 && filtered[0] === '*')) {
          filtered = ['*']
        }
        block.selectedColumns = filtered
        block.oldSelection = [...filtered]
      } else if (block.type === BlockType.WHERE) {
        if (block.selectedColumn && !validColumns.has(block.selectedColumn.name)) {
          block.selectedColumn = null
          block.selectedOperator = null
          block.selectedValue = ''
        }
      } else if (block.type === BlockType.ORDER_BY) {
        if (block.selectedColumn && !validColumns.has(block.selectedColumn)) {
          block.selectedColumn = null
        }
      } else if (block.type === BlockType.JOIN) {
        if (block.columnTable1 && !validColumns.has(block.columnTable1)) {
          block.columnTable1 = null
        }
        if (block.selectedTable) {
          const joinTableCols = new Set(
            schema[block.selectedTable]?.map((c) => `${block.selectedTable}.${c.name}`) || [],
          )
          if (block.columnTable2 && !joinTableCols.has(block.columnTable2)) {
            block.columnTable2 = null
          }
        } else {
          block.columnTable2 = null
        }
      }
    })
  },
  { deep: true },
)

// Klont einen Block aus der Palette, damit er auf die Fläche gezogen werden kann.
const cloneBlock = (blockTemplate) => {
  return createBlock(blockTemplate.type)
}

// Entfernt einen Block von der Fläche basierend auf seinem Index.
const removeBlock = (index) => {
  learningStore.canvasBlocks.splice(index, 1)
}

// Generiert den SQL-String basierend auf den Blöcken, die sich aktuell auf der Fläche befinden. Jeder Block hat eine toString()-Methode, die seine SQL-Repräsentation zurückgibt.
const generatedSql = computed(() => {
  if (canvasBlocks.value.length === 0) return '-- Ziehe Blöcke auf die Fläche --'

  let sqlString = canvasBlocks.value.map((block) => block.toString()).join('\n')
  sqlString = sqlString + ';'

  // Wenn kein JOIN-Block vorhanden ist, entfernen wir die Tabellennamen-Präfixe (z.B. "Nutzer.")
  const hasJoin = canvasBlocks.value.some((block) => block.type === BlockType.JOIN)
  if (!hasJoin) {
    tableNames.forEach((tableName) => {
      const prefix = tableName + '.'
      while (sqlString.includes(prefix)) {
        sqlString = sqlString.replace(prefix, '')
      }
    })
  }

  return sqlString
})

// Prüft, ob die Blöcke SELECT und FROM auf der Fläche vorhanden sind, da sie für eine gültige SQL-Abfrage zwingend notwendig sind.
function checkForSelectAndFromBlocks() {
  const hasSelect = canvasBlocks.value.some((block) => block.type === BlockType.SELECT)
  const hasFrom = canvasBlocks.value.some((block) => block.type === BlockType.FROM)

  if (!hasSelect || !hasFrom) {
    toast.dismiss()
    showValidationError(
      'Eine gültige SQL-Abfrage benötigt immer einen SELECT-Block und einen FROM-Block.',
    )
    return false
  }
  return true
}

// Prüft, ob auf der Fläche doppelte Blöcke vorhanden sind, die nur einmal vorkommen dürfen (SELECT, FROM, WHERE, ORDER BY, LIMIT).
const checkForDuplicates = () => {
  const blockCounts = {}
  canvasBlocks.value.forEach((block) => {
    blockCounts[block.type] = (blockCounts[block.type] || 0) + 1
  })

  const singleOccurrenceTypes = [
    { type: BlockType.SELECT, label: 'SELECT' },
    { type: BlockType.FROM, label: 'FROM' },
    { type: BlockType.WHERE, label: 'WHERE' },
    { type: BlockType.ORDER_BY, label: 'ORDER BY' },
    { type: BlockType.LIMIT, label: 'LIMIT' },
  ]

  const duplicates = []
  singleOccurrenceTypes.forEach(({ type, label }) => {
    if (blockCounts[type] > 1) {
      duplicates.push(label)
    }
  })

  if (duplicates.length > 0) {
    toast.dismiss()
    showValidationError(
      `Du hast folgende Blöcke mehrfach auf die Fläche gezogen: ${duplicates.join(', ')}. Bitte verwende jeden dieser Blöcke nur einmal.`,
    )
    return false
  }
  return true
}

// Prüft, ob die Blöcke in einer logischen Reihenfolge angeordnet sind.
const validateLogicalOrder = () => {
  const orderMap = {
    [BlockType.SELECT]: 1,
    [BlockType.FROM]: 2,
    [BlockType.JOIN]: 3,
    [BlockType.WHERE]: 4,
    [BlockType.ORDER_BY]: 5,
    [BlockType.LIMIT]: 6,
  }

  const hints = {
    [BlockType.SELECT]: 'Der SELECT-Block muss immer ganz oben stehen.',
    [BlockType.FROM]: 'Der FROM-Block kommt direkt nach dem SELECT-Block.',
    [BlockType.JOIN]:
      'Ein JOIN-Block kommt direkt nach dem FROM-Block (oder einem anderen JOIN-Block).',
    [BlockType.WHERE]:
      'Der WHERE-Block kommt nach dem FROM-Block (und nach eventuellen JOIN-Blöcken).',
    [BlockType.ORDER_BY]: 'Der ORDER BY-Block kommt nach dem WHERE-Block (oder FROM/JOIN).',
    [BlockType.LIMIT]: 'Der LIMIT-Block muss ganz am Ende stehen.',
  }

  for (let i = 0; i < canvasBlocks.value.length - 1; i++) {
    const current = canvasBlocks.value[i]
    const next = canvasBlocks.value[i + 1]

    const currentOrder = orderMap[current.type] || 0
    const nextOrder = orderMap[next.type] || 0

    if (currentOrder > nextOrder) {
      toast.dismiss()
      showValidationError(
        `Der ${current.text}-Block darf nicht vor dem ${next.text}-Block stehen.\nTipp: ${hints[next.type]}`,
      )
      return false
    }
  }
  return true
}

// Prüft, ob in den Blöcken die notwendigen Selektionen getroffen wurden (z.B. dass im FROM-Block eine Tabelle ausgewählt wurde).
const checkSelections = () => {
  const selectedTables = []

  // FROM-Blöcke prüfen
  const fromBlocks = canvasBlocks.value.filter((b) => b.type === BlockType.FROM)
  for (const fromBlock of fromBlocks) {
    if (!fromBlock.selectedTable) {
      toast.dismiss()
      showValidationError('Bitte wähle eine Tabelle im FROM-Block aus.')
      return false
    }
    selectedTables.push(fromBlock.selectedTable)
  }

  // WHERE-Blöcke prüfen
  const whereBlocks = canvasBlocks.value.filter((b) => b.type === BlockType.WHERE)
  for (const whereBlock of whereBlocks) {
    if (!whereBlock.selectedColumn) {
      toast.dismiss()
      showValidationError('Bitte wähle eine Spalte im WHERE-Block aus.')
      return false
    }
    if (!whereBlock.selectedOperator) {
      toast.dismiss()
      showValidationError('Bitte wähle einen Operator im WHERE-Block aus.')
      return false
    }
    if (
      whereBlock.selectedValue === undefined ||
      whereBlock.selectedValue === null ||
      whereBlock.selectedValue === ''
    ) {
      toast.dismiss()
      showValidationError('Bitte gib einen Wert im WHERE-Block ein.')
      return false
    }
  }

  // JOIN-Blöcke prüfen
  const joinBlocks = canvasBlocks.value.filter((b) => b.type === BlockType.JOIN)
  for (const joinBlock of joinBlocks) {
    if (!joinBlock.selectedTable) {
      toast.dismiss()
      showValidationError('Bitte wähle eine Tabelle im JOIN-Block aus.')
      return false
    }
    if (selectedTables.includes(joinBlock.selectedTable)) {
      toast.dismiss()
      showValidationError(
        `Die Tabelle "${joinBlock.selectedTable}" wird bereits in einem FROM-Block oder einem anderen JOIN-Block verwendet.`,
      )
      return false
    }
    if (!joinBlock.columnTable1) {
      toast.dismiss()
      showValidationError('Bitte wähle die erste Spalte für die Verknüpfung im JOIN-Block aus.')
      return false
    }
    if (!joinBlock.columnTable2) {
      toast.dismiss()
      showValidationError('Bitte wähle die zweite Spalte für die Verknüpfung im JOIN-Block aus.')
      return false
    }

    // Prüfen, ob die Spalten in der ON-Bedingung Primär- oder Fremdschlüssel sind
    const isPkOrFk = (qualifiedName) => {
      if (!qualifiedName) return false
      const colName = qualifiedName.split('.').pop()
      return colName === 'id' || colName.endsWith('_id')
    }

    if (!isPkOrFk(joinBlock.columnTable1) || !isPkOrFk(joinBlock.columnTable2)) {
      toast.dismiss()
      showValidationError(
        'In einem JOIN-Block muss auf einer Seite eine Primärschlüsselspalte (id) und auf der anderen Seite eine Fremdschlüsselspalte (z.B. nutzer_id) ausgewählt werden.',
      )
      return false
    }

    selectedTables.push(joinBlock.selectedTable)
  }

  // ORDER BY-Blöcke prüfen
  const orderByBlocks = canvasBlocks.value.filter((b) => b.type === BlockType.ORDER_BY)
  for (const orderByBlock of orderByBlocks) {
    if (!orderByBlock.selectedColumn) {
      toast.dismiss()
      showValidationError('Bitte wähle eine Spalte im ORDER BY-Block aus.')
      return false
    }
  }

  return true
}

// Zeigt einen Validierungsfehler als Toast an.
function showValidationError(message) {
  toast.dismiss()
  toast(message, {
    duration: 8000,
    class: '!bg-rose-100 !border-rose-200 !text-rose-900',
  })
}

// Übergeordnete Validierungsfunktion
const validateQuery = () => {
  if (canvasBlocks.value.length === 0) return false

  if (!checkForSelectAndFromBlocks()) return false
  if (!checkForDuplicates()) return false
  if (!validateLogicalOrder()) return false
  if (!checkSelections()) return false

  return true
}

// Führt die generierte SQL-Abfrage aus, nachdem sie validiert wurde.
const runQuery = async () => {
  if (!validateQuery()) {
    return
  }

  toast.dismiss()
  isLoading.value = true
  queryError.value = null
  queryResult.value = null

  try {
    const { data, error } = await supabaseClient.rpc('execute_sql', {
      query_text: generatedSql.value,
    })
    if (error) throw error
    queryResult.value = data
    // Prüfen, ob die Abfrage die Lösung für die aktuelle Aufgabe ist
    learningStore.checkAnswer(generatedSql.value)
  } catch (error) {
    queryError.value = error
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.ghost-block {
  background-color: #f8fafc !important;
  border: 2px dashed #cbd5e1 !important;
  height: 60px;
}
</style>
