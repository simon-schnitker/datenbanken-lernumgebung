# Lernumgebung für Datenbanken

Dies ist eine interaktive Lernumgebung zum Üben von SQL-Abfragen auf einem klasseninternen sozialen Netzwerk mit Vue 3 und Supabase.

## Live-Version

Die Lernumgebung kann direkt über folgenden Link aufgerufen werden:
https://simonschnitker.github.io/DatenbankenLernumgebung/

**Hinweis:** Die Live-Version ist nur zur Demonstration gedacht, da dort gemeinsame bzw. öffentliche Daten **aller** Nutzenden enthalten sind.

## Eigenes Setup für den Unterricht

Wer die Umgebung selbst nutzen möchte – zum Beispiel im eigenen Unterricht – kann sie mit einem eigenen Supabase-Projekt aufsetzen. Das Setup richtet sich an technisch versierte Personen mit Grundkenntnissen in Node.js/Vue und Supabase.

### Einrichtung in 4 Schritten

**1. Projekt herunterladen & Abhängigkeiten installieren**
Klone dieses Repository oder lade es herunter und installiere anschließend im Projektordner mit Node.js / Vue 3 die Pakete:
```bash
npm install
```

**2. Supabase-Projekt anlegen & supabase_setup.sql ausführen**
Öffne https://supabase.com/ und lege dort ein neues Projekt an. Öffne das Projekt und klicke links in der Seitenleiste auf **SQL-Editor**. Kopiere anschließend den Inhalt aus der Datei ```supabase_setup.sql``` aus diesem Repository, füge ihn im SQL-Editor in Supabase ein und führe ihn aus.

**3. Umgebungsvariablen setzen**
Nenne die Datei  ```.env.example``` aus diesem Repository zu  ```.env``` um und trage dort die Supabase-URL sowie den Anon-Key deines erstellten Supabase-Projektes ein:
 ```
VITE_SUPABASE_URL=DEINE_SUPABASE_URL 
VITE_SUPABASE_ANON_KEY=DEIN_ANON_KEY
 ```

**4. Starten & Hosten**
Lokal kannst du die App mit  ```npm run dev``` starten. Für den Einsatz im Unterricht kannst du sie anschließend auf einer Plattform deiner Wahl (z. B. GitHub Pages oder einem eigenen Server) hosten.

### Lernaufgaben anpassen
Wer die SQL-Lernaufgaben anpassen möchte, findet sie in der Datei ```src/lib/tasksData.js```.