import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getTaskPackages } from '../lib/tasksData';
import { createBlock } from '../models/SqlBlocks';
import { Column } from '../lib/databaseSchema';
import { toast } from 'vue-sonner';

// Hilfsfunktion zum Klonen von SQL-Blöcken inklusive ihrer Werte
function cloneBlockInstance(block) {
  const newBlock = createBlock(block.type);
  Object.keys(block).forEach(key => {
    if (key !== 'id') {
      if (Array.isArray(block[key])) {
        newBlock[key] = [...block[key]];
      } else if (block[key] && typeof block[key] === 'object' && key === 'selectedColumn') {
        newBlock[key] = new Column(block[key].name, block[key].type);
      } else {
        newBlock[key] = block[key];
      }
    }
  });
  return newBlock;
}

// Hilfsfunktion zur Normalisierung von SQL-Strings für den robusten Abgleich
export function normalizeSql(sql) {
  if (!sql) return '';
  let normalized = sql
    .toLowerCase()
    .replace(/--.*$/gm, '')             // SQL-Kommentare entfernen
    .replace(/"/g, "'")                  // Doppelte in einfache Anführungszeichen umwandeln
    .replace(/\s+/g, ' ')               // Whitespaces normalisieren (mehrere Spaces/Newlines zu einem Space)
    .trim()
    .replace(/;+$/, '')                 // Abschließende Semikolons entfernen
    .replace(/\s*([.,()=<>!+*/])\s*/g, '$1') // Spaces um Symbole und Operatoren entfernen
    .trim();

  // Spalten im SELECT-Teil sortieren, um Reihenfolge-Unabhängigkeit beim Vergleich zu gewährleisten
  if (normalized.startsWith('select ')) {
    const fromIndex = normalized.indexOf('from ');
    if (fromIndex !== -1) {
      const selectPart = 'select ';
      const columnsPart = normalized.substring(selectPart.length, fromIndex).trim();
      const restPart = normalized.substring(fromIndex);
      
      const columns = columnsPart.split(',').map(c => c.trim()).sort();
      normalized = selectPart + columns.join(',') + ' ' + restPart;
    }
  }

  // ON-Bedingungen in JOIN-Klauseln normalisieren
  normalized = normalized.replace(/join (\S+) on (\S+?)=(\S+)/g, (match, table, col1, col2) => {
    const sorted = [col1, col2].sort();
    return `join ${table} on ${sorted[0]}=${sorted[1]}`;
  });

  // Wenn kein JOIN in der Abfrage steht, entfernen wir alle Tabellennamen-Präfixe
  if (!normalized.includes(' join ')) {
    const tableNamesLower = ['nutzer.', 'beiträge.', 'kommentare.', 'likes.', 'follower.'];
    tableNamesLower.forEach(prefix => {
      while (normalized.includes(prefix)) {
        normalized = normalized.replace(prefix, '');
      }
    });
  }

  return normalized;
}

// Pinia-Store für die Lernumgebung, der die Logik für die Verwaltung von Aufgaben, Paketen und der Arbeitsfläche enthält.
export const useLearningStore = defineStore('learning', () => {
  const taskPackages = ref(getTaskPackages());
  const activePackageIndex = ref(0);
  const activeTaskIndex = ref(0);
  const canvasBlocks = ref([]);

  const activePackage = computed(() => taskPackages.value[activePackageIndex.value]);
  const activeTask = computed(() => activePackage.value?.tasks[activeTaskIndex.value]);

  // Wählt eine Aufgabe basierend auf Paket- und Aufgabenindex aus und lädt die entsprechenden Blöcke in die Arbeitsfläche.
  function selectTask(packageIndex, taskIndex) {
    activePackageIndex.value = packageIndex;
    activeTaskIndex.value = taskIndex;

    const task = taskPackages.value[packageIndex]?.tasks[taskIndex];
    if (task) {
      canvasBlocks.value = task.initialBlocks.map(block => cloneBlockInstance(block));
    } else {
      canvasBlocks.value = [];
    }
  }

  // Navigiert zur nächsten Aufgabe. Wenn die aktuelle Aufgabe die letzte im Paket ist, wechselt es zum nächsten Paket und wählt dessen erste Aufgabe aus.
  function nextTask() {
    const pkg = activePackage.value;
    if (!pkg) return;

    if (activeTaskIndex.value < pkg.tasks.length - 1) {
      selectTask(activePackageIndex.value, activeTaskIndex.value + 1);
    } else if (activePackageIndex.value < taskPackages.value.length - 1) {
      selectTask(activePackageIndex.value + 1, 0);
    }
  }

  // Navigiert zur vorherigen Aufgabe. Wenn die aktuelle Aufgabe die erste im Paket ist, wechselt es zum vorherigen Paket und wählt dessen letzte Aufgabe aus.
  function prevTask() {
    if (activeTaskIndex.value > 0) {
      selectTask(activePackageIndex.value, activeTaskIndex.value - 1);
    } else if (activePackageIndex.value > 0) {
      const prevPkg = taskPackages.value[activePackageIndex.value - 1];
      selectTask(activePackageIndex.value - 1, prevPkg.tasks.length - 1);
    }
  }

  // Überspringt die aktuelle Aufgabe und geht zur nächsten über, ohne sie als gelöst zu markieren.
  function skipTask() {
    nextTask();
  }

  // Prüft, ob die Benutzereingabe korrekt ist, und markiert die Aufgabe als gelöst, wenn sie korrekt ist.
  function checkAnswer(userSql) {
    const task = activeTask.value;
    if (!task) return false;
    if (task.isDone) return true;

    const normalizedUser = normalizeSql(userSql);
    const solutions = Array.isArray(task.solutionSql) ? task.solutionSql : [task.solutionSql];
    const isCorrect = solutions.some(sol => normalizeSql(sol) === normalizedUser);

    if (isCorrect) {
      task.isDone = true;

      toast.success(`Aufgabe "${task.title}" abgeschlossen!`, {
        duration: 6000,
        class: '!bg-emerald-100 !border-emerald-200 !text-emerald-900 font-semibold'
      });
      return true;
    }
    return false;
  }

  // Initialisierung mit der ersten Aufgabe
  selectTask(0, 0);

  return {
    taskPackages,
    activePackageIndex,
    activeTaskIndex,
    canvasBlocks,
    activePackage,
    activeTask,
    selectTask,
    nextTask,
    prevTask,
    skipTask,
    checkAnswer
  };
});
