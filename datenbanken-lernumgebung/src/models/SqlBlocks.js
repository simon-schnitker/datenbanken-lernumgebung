import { MousePointerClick, Database, Filter, ArrowDownUp, Hash, Merge } from 'lucide-vue-next';

// Definiert eine Auflistung von SQL-Block-Typen.
export const BlockType = Object.freeze({
    SELECT: 'SELECT',
    FROM: 'FROM',
    WHERE: 'WHERE',
    ORDER_BY: 'ORDER_BY',
    LIMIT: 'LIMIT',
    JOIN: 'JOIN'
});

// Die Basis-Klasse aller Blöcke.
export class SqlBlock {
    // Statische Variable, um jedem neuen Block eine einzigartige ID zu geben.
    static nextId = 1;

    constructor(text, type) {
        this.id = SqlBlock.nextId++;
        this.text = text;
        this.type = type;
        this.children = [];
        this.color = "";
        this.icon = null;
        this.infoText = "";
    }

    toString() {
        return '';
    }
}

export class SelectBlock extends SqlBlock {
    constructor() {
        super('Select', BlockType.SELECT);
        this.oldSelection = ['*'];
        this.selectedColumns = ['*'];
        this.color = "bg-indigo-100 border-indigo-200";
        this.icon = MousePointerClick;
        this.infoText = "Mit diesem Block wählst du die Spalten aus, die in der Ergebnismenge angezeigt werden sollen.";
    }

    toString() {
        if (this.selectedColumns.length === 0) return 'SELECT *';
        return `SELECT ${this.selectedColumns.join(', ')}`;
    }
}

export class FromBlock extends SqlBlock {
    constructor() {
        super('From', BlockType.FROM);
        this.selectedTable = null;
        this.color = 'bg-emerald-100 border-emerald-200';
        this.icon = Database;
        this.infoText = "Mit diesem Block wählst du die Tabelle aus, aus der die Daten abgerufen werden sollen.";
    }

    toString() {
        if (!this.selectedTable) return 'FROM';
        return `FROM ${this.selectedTable}`;
    }
}

export class WhereBlock extends SqlBlock {
    constructor() {
        super('Where', BlockType.WHERE);
        this.selectedColumn = null;
        this.selectedOperator = null;
        this.selectedValue = '';
        this.color = 'bg-amber-100 border-amber-200';
        this.icon = Filter;
        this.infoText = "Mit diesem Block filterst du die Zeilen der Tabelle basierend auf einer Bedingung.";
    }

    toString() {
        if (!this.selectedColumn || !this.selectedOperator) return 'WHERE';
        
        let valueStr = this.selectedValue;
        if (this.selectedColumn.type === 'varchar' || this.selectedColumn.type === 'text') {
            valueStr = `'${this.selectedValue}'`;
        } else if (this.selectedColumn.type === 'timestamp') {
            valueStr = `'${this.selectedValue}'`;
        } else {
            valueStr = this.selectedValue || '0';
        }

        return `WHERE ${this.selectedColumn.name} ${this.selectedOperator} ${valueStr}`;
    }
}

export class OrderByBlock extends SqlBlock {
    constructor() {
        super('Order By', BlockType.ORDER_BY);
        this.selectedColumn = null;
        this.isAsc = true; // true = ASC, false = DESC
        this.color = 'bg-orange-100 border-orange-200';
        this.icon = ArrowDownUp;
        this.infoText = "Mit diesem Block sortierst du die Ergebnismenge nach einer bestimmten Spalte auf- oder absteigend.";
    }

    toString() {
        if (!this.selectedColumn) return 'ORDER BY ...';
        return `ORDER BY ${this.selectedColumn} ${this.isAsc ? 'ASC' : 'DESC'}`;
    }
}

export class LimitBlock extends SqlBlock {
    constructor() {
        super('Limit', BlockType.LIMIT);
        this.limitValue = 10;
        this.color = 'bg-slate-100 border-slate-200';
        this.icon = Hash;
        this.infoText = "Mit diesem Block begrenzt du die Anzahl der ausgegebenen Zeilen in der Ergebnismenge.";
    }

    toString() {
        return `LIMIT ${this.limitValue}`;
    }
}

export class JoinBlock extends SqlBlock {
    constructor() {
        super('Join', BlockType.JOIN);
        this.selectedTable = null;
        this.columnTable1 = null;
        this.columnTable2 = null;
        this.color = 'bg-rose-100 border-rose-200';
        this.icon = Merge;
        this.infoText = "Mit diesem Block verbindest du Zeilen aus zwei Tabellen basierend auf einer gemeinsamen Spalte.";
    }

    toString() {
        if (!this.selectedTable) return 'JOIN';
        return `JOIN ${this.selectedTable} ON ${this.columnTable2} = ${this.columnTable1}`;
    }
}

// Erstellt einen neuen Block des angegebenen Typs.
// Wichtig für die Drag-and-Drop-Funktionalität, um Blöcke zu klonen.
export function createBlock(type) {
    switch (type) {
        case BlockType.SELECT: return new SelectBlock();
        case BlockType.FROM: return new FromBlock();
        case BlockType.WHERE: return new WhereBlock();
        case BlockType.ORDER_BY: return new OrderByBlock();
        case BlockType.LIMIT: return new LimitBlock();
        case BlockType.JOIN: return new JoinBlock();
        default: return new SqlBlock('UNKNOWN', 'UNKNOWN');
    }
}