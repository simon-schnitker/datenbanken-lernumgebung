export class Task {
    constructor({ level, title, description, initialBlocks = [], solutionSql, isDone = false, selfExplanationPrompt = '', useBlock = null }) {
        this.level = level; // 1 bis 4
        this.title = title; // Kurzer Titel der Aufgabe
        this.description = description; // Beschreibung der Aufgabe
        this.initialBlocks = initialBlocks; // Blöcke, die zu Beginn in der Arbeitsfläche liegen
        this.solutionSql = solutionSql; // Die korrekte SQL-Abfrage als String
        this.isDone = isDone; // Ob die Aufgabe bereits gelöst wurde
        this.selfExplanationPrompt = selfExplanationPrompt; // Selbsterklärungstext
        this.useBlock = useBlock; // Blöcke, die zur Lösung der Aufgabe verwendet werden sollen
    }
}
