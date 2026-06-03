import { TaskPackage } from '../models/TaskPackage';
import { Task } from '../models/Task';
import { SelectBlock, FromBlock, BlockType } from '../models/SqlBlocks';

// Hilfsfunktionen, um vorkonfigurierte Blöcke für die Initialisierung zu erstellen
const createFromBlock = (tableName) => {
  const block = new FromBlock();
  block.selectedTable = tableName;
  return block;
};

const createSelectAllBlock = () => {
  const block = new SelectBlock();
  block.selectedColumns = ['*'];
  block.oldSelection = ['*'];
  return block;
};

const createWhereBlock = (column, operator, value) => {
  const block = new WhereBlock();
  block.selectedColumn = column;
  block.selectedOperator = operator;
  block.value = value;
  return block;
}

export const getTaskPackages = () => [
  new TaskPackage('Einstieg', [
    new Task({
      level: 1,
      title: 'Unsere erste Abfrage',
      description: 'Willkommen in der Lernumgebung! Du hast soeben die Smarthpone-App bedient. Aber wie kommen die Daten für die Profile, Beiträge, Likes, etc. eigentlich dorthin? Sie liegen in einer Datenbank. Schau mal nach ganz unten links, dort siehst du das Datenmodell. Es zeigt dir die Tabellen unserer Datenbank. Du kannst es mit der Maus interaktiv bewegen sowie zoomen. Schaue dir die Tabelle NUTZER an, sie speichert alle Benutzerdaten.\n\nWir wollen uns im ersten Schritt die Daten dieser Nutzer anzeigen lassen. Dafür ziehst du zuerst einen SELECT-Block auf die Arbeitsfläche, dann einen FROM-Block. Im FROM-Block wählst du die Tabelle "Nutzer" aus. Probiere es einmal aus und führe die Abfrage mit dem "Abfrage ausführen"-Button aus!',
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer;',
      isDone: false,
      selfExplanationPrompt: 'Warum benötigen wir für jede Datenbankabfrage immer einen SELECT- und einen FROM-Block?',
      useBlock: [BlockType.SELECT, BlockType.FROM]
    }),
    new Task({
      level: 2,
      title: 'Nutzer filtern',
      description: 'Super, du hast alle Nutzer geladen!\nIn der Realität möchten wir jedoch meist nicht alle Nutzer sehen, sondern nur bestimmte. In diesem Fall wollen wir nur diejenigen Nutzer laden, die "Felix" heißen. Wir haben dir bereits einen SELECT- und einen FROM-Block platziert.\n\nWir benötigen nun einen WHERE-Block: Ziehe ihn in die Arbeitsfläche und stelle die Bedingung korrekt ein.',
      initialBlocks: [createSelectAllBlock(), createFromBlock('Nutzer')],
      solutionSql: "SELECT * FROM Nutzer WHERE Nutzer.name = 'Felix';",
      isDone: false,
      selfExplanationPrompt: 'Was bewirkt der WHERE-Block?',
      useBlock: [BlockType.SELECT, BlockType.FROM]
    }),
    new Task({
      level: 3,
      title: 'Bestimmte Spalten anzeigen',
      description: 'Du hast soeben gelernt, wie wir Daten filtern können. Aktuell werden bei uns standardmäßig alle Spalten der Tabelle "Nutzer" angezeigt. Das bewirkt das * im SELECT-Block.\n\nKannst du den SELECT-Block so konfigurieren, dass nur die Spalten "id, name & nutzername" angezeigt werden?',
      initialBlocks: [createSelectAllBlock(), createFromBlock('Nutzer')],
      solutionSql: 'SELECT Nutzer.nutzername, Nutzer.name FROM Nutzer;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.WHERE]
    }),
    new Task({
      level: 4,
      title: 'Nach Registrierungsdatum filtern',
      description: 'Jetzt bist du alleine dran!\nRufe alle Nutzer ab, die sich nach dem 10.06.2026 registriert haben. Zeige nur die Spalten "name, bio" an.',
      initialBlocks: [],
      solutionSql: "SELECT * FROM Nutzer WHERE Nutzer.registriert_am >= '2026-06-10';",
      isDone: false,
      useBlock: []
    })
  ]),

  new TaskPackage('Sortierung', [
    new Task({
      level: 1,
      title: 'Nutzer sortieren',
      description: 'In diesem Aufgabenpaket wollen wir zwei neue SQL-Elemente kennenlernen: ORDER BY und LIMIT. In dieser ersten Aufgabe sortieren wir die Nutzer alphabetisch nach ihrem Benutzernamen. Dafür benötigen wir wieder einen SELECT-Block (*), einen FROM-Block ("Nutzer") und den neuen ORDER BY-Block. Im ORDER BY-Block wählen wir die Spalte "nutzername" aus und stellen die Sortierung auf aufsteigend (A-Z) ein. Probiere es einmal aus, indem du die Blöcke auf die Fläche ziehst!',
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer ORDER BY Nutzer.nutzername ASC;',
      isDone: false,
      selfExplanationPrompt: 'Was ist der Unterschied zwischen ASC und DESC beim ORDER BY?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY]
    }),
    new Task({
      level: 2,
      title: 'Die neuesten Beiträge anzeigen',
      description: 'Wir möchten die neusten Beiträge aus der Tabelle "Beiträge" anzeigen, und zwar absteigend sortiert nach dem Erstellungsdatum, sodass die neuesten Beiträge ganz oben stehen. Wir haben dir den SELECT-Block bereits platziert. Füge den ORDER BY-Block für die Sortierung hinzu!',
      initialBlocks: [createSelectAllBlock(), createFromBlock('Beiträge')],
      solutionSql: 'SELECT * FROM Beiträge ORDER BY Beiträge.erstellt_am DESC;',
      isDone: false,
      selfExplanationPrompt: 'Wieso ist es sinnvoll, Beiträge in sozialen Medien standardmäßig absteigend (DESC) nach dem Erstellungsdatum zu sortieren?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY]
    }),
    new Task({
      level: 3,
      title: 'Die 3 neuesten Beiträge',
      description: 'Jetzt kombinieren wir Sortierung und Limitierung. Wir möchten nur die 3 neuesten Beiträge der Plattform sehen. Verwende einen SELECT-Block, einen FROM-Block, sortiere absteigend nach "erstellt_am" und begrenze die Ergebnismenge mit einem LIMIT-Block auf 3 Zeilen.',
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Beiträge ORDER BY Beiträge.erstellt_am DESC LIMIT 3;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY, BlockType.LIMIT]
    }),
    new Task({
      level: 4,
      title: 'Top 5 älteste Nutzer',
      description: 'Finde die 5 am längsten registrierten Nutzer (d.h. die ältesten Konten). Gib deren Namen ("name") und ihr Registrierungsdatum ("registriert_am") aus. Sortiere dazu nach dem Registrierungsdatum aufsteigend und limitiere das Ergebnis auf 5.',
      initialBlocks: [],
      solutionSql: 'SELECT Nutzer.name, Nutzer.registriert_am FROM Nutzer ORDER BY Nutzer.registriert_am ASC LIMIT 5;',
      isDone: false,
      useBlock: []
    })
  ]),

  new TaskPackage('Joins', [
    new Task({
      level: 1,
      title: 'Beiträge mit Autorennamen anzeigen',
      description: 'In diesem Ausgabenpaket werden wir lernen, wie Tabellen miteinander zusammenhängen. Tabellen hängen über Primär- und Fremdschlüssel zusammen. Die Tabelle "Beiträge" hat eine Spalte "nutzer_id" (Fremdschlüssel), welche auf die Spalte "id" (Primärschlüssel) in der Tabelle "Nutzer" verweist. Um den Namen des Autors zu jedem Beitrag anzuzeigen, müssen wir beide Tabellen verbinden. Baue das Beispiel nach: Ein SELECT-Block (*), ein FROM-Block ("Beiträge"), und ein JOIN-Block für die Tabelle "Nutzer" mit der Bedingung "Beiträge.nutzer_id = Nutzer.id".',
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id;',
      isDone: false,
      selfExplanationPrompt: 'Was ist der Unterschied zwischen einem Primärschlüssel und einem Fremdschlüssel?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN]
    }),
    new Task({
      level: 2,
      title: 'Kommentare mit Benutzernamen',
      description: 'Wir möchten alle Kommentare anzeigen und den Benutzernamen des Verfassers dazuladen. Dafür verbinden wir die Tabelle "Kommentare" mit der Tabelle "Nutzer". Auf dem Canvas haben wir dir den SELECT- und FROM-Block für "Kommentare" bereits vorbereitet. Füge den passenden JOIN-Block hinzu, um die Tabelle "Nutzer" über die Spalte "Kommentare.nutzer_id" und "Nutzer.id" zu verbinden.',
      initialBlocks: [createSelectAllBlock(), createFromBlock('Kommentare')],
      solutionSql: 'SELECT * FROM Kommentare JOIN Nutzer ON Kommentare.nutzer_id = Nutzer.id;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN]
    }),
    new Task({
      level: 3,
      title: 'Inhalte von Beiträgen filtern',
      description: 'Wir wollen den Inhalt (inhalt) von Beiträgen und den Namen (name) der Autoren anzeigen, aber nur für den Nutzer mit dem Benutzernamen (nutzername) "max_mustermann". Verwende dafür einen SELECT-Block (für "Beiträge.inhalt" und "Nutzer.name"), einen FROM-Block für "Beiträge", verbinde "Nutzer" per JOIN (über "Beiträge.nutzer_id = Nutzer.id") und filtere per WHERE-Block nach "Nutzer.nutzername = \'max_mustermann\'".',
      initialBlocks: [],
      solutionSql: "SELECT Beiträge.inhalt, Nutzer.name FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id WHERE Nutzer.nutzername = 'max_mustermann';",
      isDone: false,
      selfExplanationPrompt: 'In welcher Reihenfolge müssen FROM, JOIN und WHERE Blöcke stehen und warum ist das so?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN, BlockType.WHERE]
    }),
    new Task({
      level: 4,
      title: 'Alle Kommentare zu Beitrag ID 1',
      description: 'Finde alle Kommentare (zeige nur den Kommentar-Inhalt "Kommentare.inhalt" und den Namen des Kommentators "Nutzer.name" an), die zum Beitrag mit der ID 1 verfasst wurden. Du musst dafür die Tabelle "Kommentare" mit der Tabelle "Nutzer" verbinden. Filtere danach mit einem WHERE-Block nach der Beitrag-ID.',
      initialBlocks: [],
      solutionSql: 'SELECT Kommentare.inhalt, Nutzer.name FROM Kommentare JOIN Nutzer ON Kommentare.nutzer_id = Nutzer.id WHERE Kommentare.beitrag_id = 1;',
      isDone: false,
      selfExplanationPrompt: 'Wie hängen die Tabellen Kommentare, Nutzer und Beiträge logisch in unserem Datenmodell zusammen?',
      useBlock: []
    })
  ])
];
