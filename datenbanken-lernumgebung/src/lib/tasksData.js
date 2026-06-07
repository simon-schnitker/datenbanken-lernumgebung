import { TaskPackage } from '../models/TaskPackage';
import { Task } from '../models/Task';
import { Step } from '../models/Step';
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

export const getTaskPackages = () => [
  new TaskPackage('SELECT und FROM', [
    new Task({
      level: 1,
      title: 'Unsere erste Abfrage',
      intro: 'Willkommen hinter den Kulissen der Social Media-App! Hier erfährst du, wie soziale Netzwerke ihre Daten im Hintergrund speichern. Die geschieht mit einer sogenannten <b>Datenbank</b>. Datenbanken speichern Profile, Beiträge, Likes, usw. in <b>Tabellen</b>. Unten links siehst du das <b>Datenmodell</b> unserer Datenbank. Du kannst es mit der Maus interaktiv bewegen sowie zoomen.\n\nWir werden in den kommenden Aufgaben gemeinsam die Sprache <b>SQL</b> lernen, mit der wir Abfragen schreiben können, um Daten aus unserer Datenbank gezielt abrufen zu können.\n\nSieh dir zu Beginn einmal die Tabelle <b>Nutzer</b> an. Sie enthält alle Nutzerdaten und besitzt die Spalten <b>id</b>, <b>name</b>, <b>passwort</b>, <b>registriert_am</b> und <b>bio</b>.',
      taskDescription: 'Zeige alle Daten der Tabelle <b>Nutzer</b> an.',
      steps: [
        new Step({
          title: 'SELECT-Block platzieren',
          text: 'Ziehe zuerst einen <b>SELECT-Block</b> auf die Arbeitsfläche. Dieser gibt an, welche <b>Spalten</b> wir aus einer Tabelle abrufen möchten',
          helpText: 'Das Sternchen <b>(*)</b> bedeutet, dass <b>alle</b> verfügbaren Spalten abgerufen werden.',
          blockType: 'SELECT'
        }),
        new Step({
          title: 'FROM-Block hinzufügen',
          text: 'Ziehe einen <b>FROM-Block</b> darunter. Dieser gibt an, aus welcher Tabelle wir Daten abrufen möchten. Du wählst dort die Tabelle <b>Nutzer</b> aus.',
          blockType: 'FROM'
        }),
        new Step({
          title: 'Abfrage ausführen',
          text: 'Klicke auf den Button <b>Abfrage ausführen</b>, um das Ergebnis zu sehen.',
          blockType: 'RUN'
        })
      ],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer;',
      isDone: false,
      selfExplanationPrompt: 'Warum benötigen wir für jede Datenbankabfrage immer einen SELECT- und einen FROM-Block?',
      useBlock: [BlockType.SELECT, BlockType.FROM]
    }),
    new Task({
      level: 2,
      title: 'Bestimmte Spalten anzeigen',
      intro: 'Super, du hast deine erste SQL-Abfrage erfolgreich gemeistert!\nIn der Praxis möchten wir jedoch oft nicht alle Spalten einer Tabelle laden, sondern nur ganz Bestimmte. Wir haben dir bereits einen SELECT- und einen FROM-Block auf der Arbeitsfläche platziert.',
      taskDescription: 'Passe nun den <b>SELECT-Block</b> so an, dass nur die Spalten <b>id</b>, <b>name</b> und <b>bio</b> aus der Tabelle <b>Nutzer</b> abgerufen werden.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Nutzer')],
      solutionSql: 'SELECT Nutzer.id, Nutzer.name, Nutzer.bio FROM Nutzer;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM]
    }),
    new Task({
      level: 3,
      title: 'Beiträge abrufen',
      intro: 'Nun bist du alleine dran! Wende dein gelerntes Wissen auf eine andere Tabelle an.',
      taskDescription: 'Rufe die Spalten <b>nutzer_id</b> und <b>inhalt</b> aus der Tabelle <b>Beiträge</b> ab.',
      steps: [],
      initialBlocks: [],
      solutionSql: 'SELECT nutzer_id, inhalt FROM Beiträge;',
      isDone: false,
      useBlock: []
    })
  ]),

  new TaskPackage('WHERE', [
    new Task({
      level: 1,
      title: 'Nutzer filtern',
      intro: 'Im ersten Aufgabenpaket haben wir immer <b>alle Zeilen</b> einer Tabelle abgerufen. Um nur bestimmte Zeilen aus einer Tabelle zu laden, nutzen wir in SQL die <b>WHERE-Bedingung</b>. Damit können wir Kriterien festlegen, die eine Zeile erfüllen muss.',
      taskDescription: 'Filtere die Tabelle <b>Nutzer</b>, sodass nur die Nutzer mit dem Namen <b>Felix</b> angezeigt werden.',
      steps: [
        new Step({
          title: 'SELECT- und FROM-Block platzieren',
          text: 'Ziehe wie gelernt einen <b>SELECT-</b> und einen <b>FROM-Block</b> auf die Arbeitsfläche.',
          blockType: 'SELECT'
        }),
        new Step({
          title: 'WHERE-Block hinzufügen',
          text: 'Ziehe einen <b>WHERE-Block</b> unter den FROM-Block. Wähle dann die Spalte <b>name</b>, den Operator <b>=</b> und trage als Wert <b>Felix</b> ein.',
          blockType: 'WHERE'
        }),
        new Step({
          title: 'Abfrage ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN'
        })
      ],
      initialBlocks: [],
      solutionSql: "SELECT * FROM Nutzer WHERE Nutzer.name = 'Felix';",
      isDone: false,
      selfExplanationPrompt: 'Was hat der WHERE-Block bewirkt?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.WHERE]
    }),
    new Task({
      level: 2,
      title: 'Heutige Beiträge',
      intro: 'Wir wechseln nun einmal zur Tabelle <b>Beiträge</b> und möchten dort ein paar bestimmte Einträge herausfiltern. Der SELECT-Block ist bereits für dich platziert.',
      taskDescription: 'Füge einen <b>FROM-Block</b> hinzu und wähle die Tabelle <b>Beiträge</b> aus.\nErgänze einen <b>WHERE-Block</b>, um nur die Beiträge zu sehen, die <b>heute</b> erstellt wurden.',
      steps: [],
      initialBlocks: [createSelectAllBlock()],
      solutionSql: "SELECT Nutzer.name, Nutzer.bio FROM Nutzer WHERE Nutzer.nutzername = 'max_mustermann';",
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.WHERE]
    }),
    new Task({
      level: 3,
      title: 'Neu registrierte Konten',
      intro: 'Jetzt bist du wieder alleine dran! Finde heraus, wer sich ab dem 05.06.2026 in der Social Media-App einen Account erstellt hat.',
      taskDescription: 'Rufe die Spalte <b>name</b> und <b>registriert_am</b> der Tabelle <b>Nutzer</b> ab, die sich am <b>05.06.2026 oder später</b> registriert haben.',
      steps: [],
      initialBlocks: [],
      solutionSql: "SELECT Nutzer.name, Nutzer.registriert_am FROM Nutzer WHERE Nutzer.registriert_am >= '2026-06-05';",
      isDone: false,
      useBlock: []
    })
  ]),

  new TaskPackage('ORDER BY und LIMIT', [
    new Task({
      level: 1,
      title: 'Sortieren & Begrenzen',
      intro: 'In diesem Aufgabenpaket lernen wir zwei neue Befehle in SQL kennen. Mit <b>ORDER BY</b> können wir unsere Ergebnisse sortieren (aufsteigend mit <b>ASC</b> oder absteigend mit <b>DESC</b>).\nMit <b>LIMIT</b> können wir die Ergebnismenge auf eine feste Anzahl von Zeilen begrenzen.',
      taskDescription: 'Zeige alle Nutzer an, sortiert nach ihrem Namen in aufsteigender Reihenfolge (<b>ASC</b>).\nBeschränke das Ergebnis auf die ersten <b>20</b> Einträge.',
      steps: [
        new Step({
          title: 'Basis-Abfrage platzieren',
          text: 'Platziere wie gewohnt einen <b>SELECT-</b> und einen <b>FROM-Block</b>. Wähle die Tabelle <b>Nutzer</b> aus.',
          blockType: 'SELECT'
        }),
        new Step({
          title: 'Sortierung hinzufügen',
          text: 'Ziehe einen <b>ORDER BY-Block</b> darunter, wähle die Spalte <b>name</b> und setze die Sortierrichtung auf aufsteigend (<b>ASC</b>).',
          blockType: 'ORDER_BY'
        }),
        new Step({
          title: 'Limitierung hinzufügen',
          text: 'Ziehe darunter einen <b>LIMIT-Block</b> und trage den Wert <b>20</b> ein.',
          blockType: 'LIMIT'
        }),
        new Step({
          title: 'Abfrage ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN'
        })
      ],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer ORDER BY Nutzer.name ASC LIMIT 20;',
      isDone: false,
      selfExplanationPrompt: 'Was ist der Unterschied zwischen ASC und DESC beim ORDER BY?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY, BlockType.LIMIT]
    }),
    new Task({
      level: 2,
      title: 'Die neuesten Beiträge',
      intro: 'Wir möchten die neuesten Beiträge abrufen, sodass das aktuellste Erstellungsdatum ganz oben steht. Die Blöcke SELECT und FROM sind bereits platziert.',
      taskDescription: 'Sortiere die Beiträge absteigend (<b>DESC</b>) nach ihrem <b>Erstellungsdatum</b>.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Beiträge')],
      solutionSql: 'SELECT * FROM Beiträge ORDER BY Beiträge.erstellt_am DESC;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY]
    }),
    new Task({
      level: 3,
      title: 'Die 3 neusten Kommentare',
      intro: 'Du bist wieder dran! Finde heraus, welche 3 Komment als allerletztes verfasst wurden.',
      taskDescription: 'Schreibe eine Abfrage, die die Spalten <b>nutzer_id</b>, <b>inhalt</b> und <b>erstellt_am</b> der Tabelle <b>Kommentare</b> abruft. Sortiere die Kommentare nach ihrem Erstellungsdatum in absteigender Reihenfolge und begrenze das Ergebnis auf 3.',
      steps: [],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Kommentare ORDER BY Kommentare.erstellt_am DESC LIMIT 3;',
      isDone: false,
      useBlock: []
    })
  ]),

  new TaskPackage('JOINS', [
    new Task({
      level: 1,
      title: 'Tabellen verbinden mit JOIN',
      intro: 'In diesem Aufgabenpaket gehen wir etwas tiefer in SQL hinein.\nDu hast bereits erkannt, dass die Daten auf mehrere Tabellen verteilt sind. Jede Tabelle hat einen <b>Primärschlüssel</b> (der gelbe 🔑), der jede Zeile eindeutig mit einer Nummer identifiziert. <b>Fremdschlüssel</b> (der graue 🗝️) sind Spalten, die auf Primärschlüssel von anderen Tabellen verweisen.\n\n<b>Beispiel:</b>\nSchaue einmal in das Datenmodell unten links. Die Spalte <b>nutzer_id</b> der Tabelle <b>Kommentare</b> verweist auf die Spalte <b>id</b> der Tabelle <b>Nutzer</b>. So wird in unserer Datenbank gespeichert, welcher Kommentar von welchem Benutzer verfasst wurde. <b>Clever, oder?</b>\n\nMit einem <b>JOIN</b> können wir in SQL Tabellen über diese Schlüsselspalten miteinander verbinden.',
      taskDescription: 'Verbinde die Tabelle <b>Kommentare</b> mit der Tabelle <b>Nutzer</b>, um alle Kommentare samt ihrer Autoren anzuzeigen.',
      steps: [
        new Step({
          title: 'Basis-Abfrage erstellen',
          text: 'Platziere einen <b>SELECT-</b> und einen <b>FROM-Block</b>. Wähle die Tabelle <b>Kommentare</b> aus.',
          blockType: 'SELECT'
        }),
        new Step({
          title: 'Tabellenverknüpfung hinzufügen',
          text: 'Ziehe einen <b>JOIN-Block</b> darunter. Wähle die Tabelle <b>Nutzer</b> aus und stelle die ON-Bedingung auf <b>Kommentare.nutzer_id = Nutzer.id</b>.',
          helpText: 'Ein JOIN verbindet die Zeilen zweier Tabellen dort, wo die ON-Bedingung erfüllt ist.',
          blockType: 'JOIN'
        }),
        new Step({
          title: 'Abfrage ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN'
        })
      ],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Kommentare JOIN Nutzer ON Kommentare.nutzer_id = Nutzer.id;',
      isDone: false,
      selfExplanationPrompt: 'Was ist der Unterschied zwischen einem Primärschlüssel und einem Fremdschlüssel?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN]
    }),
    new Task({
      level: 2,
      title: 'Beiträge mit Nutzernamen',
      intro: 'Wir möchten nun alle Beiträge anzeigen inklusive die Namen der Autoren (Nutzer). Wir haben dir SELECT und FROM bereits platziert.',
      taskDescription: 'Füge einen <b>JOIN-Block</b> hinzu, um die Tabelle <b>Beiträge</b> mit der Tabelle <b>Nutzer</b> über die ON-Bedingung <b>Beiträge.nutzer_id = Nutzer.id</b> zu verbinden.\nZeige nur die Spalten <b>name</b> und <b>inhalt</b> an.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Beiträge')],
      solutionSql: 'SELECT * FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN]
    }),
    new Task({
      level: 3,
      title: 'Inhalte filtern',
      intro: 'In dieser letzten Aufgabe verbinden wir Tabellen und filtern das Ergebnis zusätzlich mit einer WHERE-Bedingung.',
      taskDescription: 'Verbinde die Tabellen <b>Nutzer</b> und <b>Kommentare</b> mittels JOIN. Zeige nur die Spalten <b>name</b> und <b>inhalt</b> an und filtere die Daten, sodass nur die Kommentare von dem Nutzer <b>Felix</b> angezeigt werden.',
      steps: [],
      initialBlocks: [],
      solutionSql: "SELECT Beiträge.inhalt, Nutzer.name FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id WHERE Nutzer.nutzername = 'max_mustermann';",
      isDone: false,
      useBlock: []
    })
  ])
];
