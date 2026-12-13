import { TaskPackage } from '../models/TaskPackage'
import { Task } from '../models/Task'
import { Step } from '../models/Step'
import { SelectBlock, FromBlock, BlockType } from '../models/SqlBlocks'

// Hilfsfunktionen, um vorkonfigurierte Blöcke für die Initialisierung zu erstellen
const createFromBlock = (tableName) => {
  const block = new FromBlock()
  block.selectedTable = tableName
  return block
}

const createSelectAllBlock = () => {
  const block = new SelectBlock()
  block.selectedColumns = ['*']
  block.oldSelection = ['*']
  return block
}

// Hier werden die Aufgabenpakete und deren Aufgaben definiert. Jede Aufgabe enthält Informationen wie Titel, Beschreibung, Schritte, initiale Blöcke, Lösung und weitere Metadaten.
export const getTaskPackages = () => [
  new TaskPackage('SELECT und FROM', [
    new Task({
      level: 1,
      title: 'Unsere erste Abfrage',
      intro:
        'Willkommen hinter den Kulissen der Social Media-App! Hier erfährst du, wie soziale Netzwerke ihre Daten im Hintergrund speichern. Die geschieht mit einer sogenannten <b>Datenbank</b>. Datenbanken speichern Profile, Beiträge, Likes, usw. in <b>Tabellen</b>. Unten links siehst du das <b>Datenmodell</b> unserer Datenbank. Du kannst es mit der Maus interaktiv bewegen sowie zoomen.\n\nWir werden in den kommenden Aufgaben gemeinsam die Sprache <b>SQL</b> lernen, mit der wir Abfragen schreiben können, um Daten aus unserer Datenbank gezielt abzurufen.\n\nSieh dir zu Beginn einmal die Tabelle <b>Nutzer</b> an. Sie enthält alle Nutzerdaten und besitzt die Spalten <b>id</b>, <b>name</b>, <b>passwort</b>, <b>registriert_am</b> und <b>bio</b>.',
      taskDescription: 'Rufe alle Daten der Tabelle <b>Nutzer</b> ab.',
      steps: [
        new Step({
          title: 'SELECT',
          text: 'Ziehe zuerst einen <b>SELECT-Block</b> auf die Arbeitsfläche. Dieser gibt an, welche <b>Spalten</b> wir aus einer Tabelle abrufen möchten.',
          blockType: 'SELECT',
        }),
        new Step({
          title: 'FROM',
          text: 'Ziehe einen <b>FROM-Block</b> darunter. Dieser gibt an, aus welcher Tabelle wir Daten abrufen möchten. Du wählst dort die Tabelle <b>Nutzer</b> aus.',
          blockType: 'FROM',
        }),
        new Step({
          title: 'Ausführen',
          text: 'Klicke auf den Button <b>Abfrage ausführen</b>.',
          blockType: 'RUN',
        }),
      ],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer;',
      isDone: false,
      selfExplanationPrompt:
        'Warum benötigen wir für jede Datenbankabfrage immer einen <b>SELECT-</b> und einen <b>FROM-Block</b>?',
      useBlock: [BlockType.SELECT, BlockType.FROM],
    }),
    new Task({
      level: 2,
      title: 'Bestimmte Spalten anzeigen',
      intro:
        'Super, du hast deine erste SQL-Abfrage gemeistert!\nIn der Praxis möchten wir jedoch oft nicht alle Spalten einer Tabelle abrufen, sondern nur ganz Bestimmte. Wir haben dir bereits einen SELECT- und einen FROM-Block auf der Arbeitsfläche platziert.',
      taskDescription:
        'Passe den <b>SELECT-Block</b> so an, dass nur die Spalten <b>id</b>, <b>name</b> und <b>bio</b> aus der Tabelle <b>Nutzer</b> abgerufen werden.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Nutzer')],
      solutionSql: 'SELECT id, name, bio FROM Nutzer;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM],
    }),
    new Task({
      level: 3,
      title: 'Beiträge abrufen',
      intro: 'Nun bist du alleine dran! Wende dein gelerntes Wissen auf eine andere Tabelle an.',
      taskDescription:
        'Rufe die Spalten <b>nutzer_id</b> und <b>inhalt</b> aus der Tabelle <b>Beiträge</b> ab.',
      steps: [],
      initialBlocks: [],
      solutionSql: 'SELECT nutzer_id, inhalt FROM Beiträge;',
      isDone: false,
      useBlock: [],
    }),
  ]),

  new TaskPackage('WHERE', [
    new Task({
      level: 1,
      title: 'Nutzer filtern',
      intro:
        'Im ersten Aufgabenpaket haben wir immer <b>alle Zeilen</b> einer Tabelle abgerufen. Um nur bestimmte Zeilen aus einer Tabelle zu laden, nutzen wir in SQL die <b>WHERE-Bedingung</b>. Damit können wir Kriterien festlegen, die eine Zeile erfüllen muss.',
      taskDescription:
        'Filtere die Tabelle <b>Nutzer</b>, sodass nur die Nutzer mit dem Namen <b>Felix</b> angezeigt werden.',
      steps: [
        new Step({
          title: 'SELECT & FROM',
          text: 'Ziehe wie gelernt einen <b>SELECT-</b> und einen <b>FROM-Block</b> auf die Arbeitsfläche. Wähle im FROM-Block die Tabelle <b>Nutzer</b> aus.',
          blockType: 'SELECT',
        }),
        new Step({
          title: 'WHERE',
          text: 'Ziehe einen <b>WHERE-Block</b> unter den FROM-Block. Wähle dann die Spalte <b>name</b> und den Operator <b>=</b> aus. Trage als Wert <b>Felix</b> ein.',
          blockType: 'WHERE',
        }),
        new Step({
          title: 'Ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN',
        }),
      ],
      initialBlocks: [],
      solutionSql: "SELECT * FROM Nutzer WHERE Nutzer.name = 'Felix';",
      isDone: false,
      selfExplanationPrompt: 'Was hat der <b>WHERE-Block</b> bewirkt?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.WHERE],
    }),
    new Task({
      level: 2,
      title: 'Vergangene Beiträge',
      intro:
        'Wir wechseln nun einmal zur Tabelle <b>Beiträge</b> und möchten dort ein paar Einträge abrufen. Der SELECT-Block ist bereits für dich platziert.',
      taskDescription:
        'Füge einen <b>FROM-Block</b> hinzu und wähle die Tabelle <b>Beiträge</b> aus.\nErgänze einen <b>WHERE-Block</b>, um die Beiträge abzurufen, die am <b>30.05.2026 oder früher</b> erstellt wurden.\n\n<b>Tipp:</b> Verwende den Operator <b><=</b> (kleiner oder gleich).',
      steps: [],
      initialBlocks: [createSelectAllBlock()],
      solutionSql: "SELECT * FROM Beiträge WHERE erstellt_am <= '2026-05-30';",
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.WHERE],
    }),
    new Task({
      level: 3,
      title: 'Neu registrierte Nutzer',
      intro:
        'Jetzt bist du wieder alleine dran! Finde heraus, wer sich seit dem 10.06.2026 einen Account erstellt hat.',
      taskDescription:
        'Zeige die Spalten <b>name</b> und <b>registriert_am</b> aus der Tabelle <b>Nutzer</b> an.\nFiltere die Daten so, dass nur Nutzer angezeigt werden, die sich am <b>10.06.2026 oder später</b> registriert haben.',
      steps: [],
      initialBlocks: [],
      solutionSql: "SELECT name, registriert_am FROM Nutzer WHERE registriert_am >= '2026-06-10';",
      isDone: false,
      useBlock: [],
    }),
  ]),

  new TaskPackage('ORDER BY und LIMIT', [
    new Task({
      level: 1,
      title: 'Sortieren & Begrenzen',
      intro:
        'In diesem Aufgabenpaket lernen wir zwei neue Befehle in SQL kennen.\nMit <b>ORDER BY</b> können wir unsere Ergebnisse sortieren (aufsteigend mit <b>ASC</b>, absteigend mit <b>DESC</b>).\nMit <b>LIMIT</b> können wir die Ergebnismenge auf eine feste Anzahl von Zeilen begrenzen.',
      taskDescription:
        'Zeige alle Nutzer an, sortiert nach ihrem Namen in aufsteigender Reihenfolge (<b>ASC</b>).\nBeschränke das Ergebnis auf die ersten <b>20</b> Zeilen.',
      steps: [
        new Step({
          title: 'Basis-Abfrage',
          text: 'Platziere wie gewohnt den <b>SELECT-</b> und <b>FROM-Block</b>. Wähle die Tabelle <b>Nutzer</b> aus.',
          blockType: 'SELECT',
        }),
        new Step({
          title: 'Sortieren',
          text: 'Ziehe einen <b>ORDER BY-Block</b> darunter, wähle die Spalte <b>name</b> und setze die Sortierrichtung auf aufsteigend (<b>ASC</b>).',
          blockType: 'ORDER_BY',
        }),
        new Step({
          title: 'Limitieren',
          text: 'Ziehe darunter einen <b>LIMIT-Block</b> und trage den Wert <b>20</b> ein.',
          blockType: 'LIMIT',
        }),
        new Step({
          title: 'Ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN',
        }),
      ],
      initialBlocks: [],
      solutionSql: 'SELECT * FROM Nutzer ORDER BY name ASC LIMIT 20;',
      isDone: false,
      selfExplanationPrompt: 'Was ist der Unterschied zwischen <b>ASC</b> und <b>DESC</b> beim ORDER BY?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY, BlockType.LIMIT],
    }),
    new Task({
      level: 2,
      title: 'Die 5 neuesten Beiträge',
      intro:
        'Wir möchten die 5 neuesten Beiträge abrufen, sodass das jüngste Erstellungsdatum ganz oben steht. Die Blöcke SELECT und FROM sind bereits platziert.',
      taskDescription:
        'Sortiere die Beiträge absteigend (<b>DESC</b>) nach ihrem <b>Erstellungsdatum</b>.\nLimitiere anschließend die Ergebnismenge auf <b>5</b>.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Beiträge')],
      solutionSql: 'SELECT * FROM Beiträge ORDER BY Beiträge.erstellt_am DESC LIMIT 5;',
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.ORDER_BY, BlockType.LIMIT],
    }),
    new Task({
      level: 3,
      title: 'Die 3 neusten Kommentare',
      intro:
        'Du bist wieder alleine dran! Finde heraus, welche 3 Kommentare als neueste verfasst wurden.',
      taskDescription:
        'Schreibe eine Abfrage, welche die <b>3 Kommentare</b> abruft, die zuletzt geschrieben wurden. Zeige nur die Spalten <b>inhalt</b> und <b>erstellt_am</b> an.',
      steps: [],
      initialBlocks: [],
      solutionSql: 'SELECT inhalt, erstellt_am FROM Kommentare ORDER BY erstellt_am DESC LIMIT 3;',
      isDone: false,
      useBlock: [],
    }),
  ]),

  new TaskPackage('JOINS', [
    new Task({
      level: 1,
      title: 'Tabellen verbinden mit JOIN',
      intro:
        'In diesem Aufgabenpaket gehen wir etwas tiefer in SQL hinein.\nDu hast bereits erkannt, dass die Daten auf mehrere Tabellen verteilt sind. Jede Tabelle hat einen <b>Primärschlüssel</b> (der gelbe 🔑), der jede Zeile eindeutig mit einer Nummer identifiziert. <b>Fremdschlüssel</b> (der graue 🗝️) sind Spalten, die auf Primärschlüssel von anderen Tabellen verweisen.\n\n<b>Beispiel:</b>\nSchaue einmal in das Datenmodell unten links. Die Spalte <b>nutzer_id</b> der Tabelle <b>Kommentare</b> verweist auf die Spalte <b>id</b> der Tabelle <b>Nutzer</b>. So wird in unserer Datenbank gespeichert, welcher Kommentar von welchem Nutzer verfasst wurde. <b>Clever, oder?</b>\n\nMit einem <b>JOIN</b> können wir in SQL Tabellen über diese Schlüsselspalten miteinander verbinden.',
      taskDescription:
        'Verbinde die Tabelle <b>Kommentare</b> mit der Tabelle <b>Nutzer</b>, um alle Kommentare samt ihrer Autoren anzuzeigen.',
      steps: [
        new Step({
          title: 'Basis-Abfrage',
          text: 'Platziere einen <b>SELECT-</b> und einen <b>FROM-Block</b>. Wähle die Tabelle <b>Kommentare</b> aus.',
          blockType: 'SELECT',
        }),
        new Step({
          title: 'Tabellen verbinden',
          text: 'Ziehe einen <b>JOIN-Block</b> darunter. Wähle die Tabelle <b>Nutzer</b> aus und stelle die ON-Bedingung auf <b>Nutzer.id = Kommentare.nutzer_id</b>.',
          helpText:
            'Ein JOIN verbindet die Zeilen zweier Tabellen dort, wo die ON-Bedingung erfüllt ist.',
          blockType: 'JOIN',
        }),
        new Step({
          title: 'Ausführen',
          text: 'Führe die Abfrage aus.',
          blockType: 'RUN',
        }),
      ],
      initialBlocks: [],
      solutionSql: [
        'SELECT * FROM Kommentare JOIN Nutzer ON Nutzer.id = Kommentare.nutzer_id;',
        'SELECT * FROM Nutzer JOIN Kommentare ON Nutzer.id = Kommentare.nutzer_id;',
      ],
      isDone: false,
      selfExplanationPrompt:
        'Was ist der Unterschied zwischen einem <b>Primärschlüssel</b> und einem <b>Fremdschlüssel</b>?',
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN],
    }),
    new Task({
      level: 2,
      title: 'Beiträge mit Nutzernamen',
      intro:
        'Wir möchten nun alle Beiträge anzeigen zusammen mit den Namen der Verfasser. Wir haben dir SELECT und FROM bereits platziert.',
      taskDescription:
        'Verwende einen <b>JOIN-Block</b>, um die Tabelle <b>Beiträge</b> mit der Tabelle <b>Nutzer</b> zu verbinden.\nZeige nur die Spalten <b>Beiträge.inhalt</b> und <b>Nutzer.name</b> an.',
      steps: [],
      initialBlocks: [createSelectAllBlock(), createFromBlock('Beiträge')],
      solutionSql: [
        'SELECT Beiträge.inhalt, Nutzer.name FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id;',
        'SELECT Beiträge.inhalt, Nutzer.name FROM Nutzer JOIN Beiträge ON Beiträge.nutzer_id = Nutzer.id;',
      ],
      isDone: false,
      useBlock: [BlockType.SELECT, BlockType.FROM, BlockType.JOIN],
    }),
    new Task({
      level: 3,
      title: 'Inhalte filtern',
      intro:
        'In dieser finalen Aufgabe kombinierst du alles, was du heute gelernt hast.\nEin Nutzer namens <b>Levi</b> sorgt auf unserer Plattform für viel Diskussionsstoff zum Thema Schule. Du sollst nun seine <b>Beiträge</b> genauer unter die Lupe zu nehmen.',
      taskDescription:
        'Erstelle eine Übersicht, welche die Spalten <b>Name</b>, <b>Inhalt</b> und <b>Erstellungsdatum</b> abruft. Du musst dazu die Tabellen <b>Beiträge</b> und <b>Nutzer</b> miteinander verbinden.\nFiltere anschließend die Daten so, dass nur die Beiträge von <b>Levi</b> angezeigt werden. Sortiere die Ergebnisse <b>absteigend</b> nach dem Erstellungsdatum.',
      steps: [],
      initialBlocks: [],
      solutionSql: [
        "SELECT Nutzer.name, Beiträge.inhalt, Beiträge.erstellt_am FROM Beiträge JOIN Nutzer ON Beiträge.nutzer_id = Nutzer.id WHERE Nutzer.name = 'Levi' ORDER BY Beiträge.erstellt_am DESC;",
        "SELECT Nutzer.name, Beiträge.inhalt, Beiträge.erstellt_am FROM Nutzer JOIN Beiträge ON Beiträge.nutzer_id = Nutzer.id WHERE Nutzer.name = 'Levi' ORDER BY Beiträge.erstellt_am DESC;",
      ],
      isDone: false,
      useBlock: [],
    }),
  ]),
]
