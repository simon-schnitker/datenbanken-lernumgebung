// Definiert eine Auflistung von SQL-Block-Typen.
export const BlockType = Object.freeze({
    SELECT: 'SELECT',
    FROM: 'FROM',
    WHERE: 'WHERE',
    ORDER_BY: 'ORDER_BY',
    LIMIT: 'LIMIT'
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
    }

    toString() {
        return '';
    }
}

export class SelectBlock extends SqlBlock {
    constructor() {
        super('SELECT', BlockType.SELECT);
        this.selectedColumns = [];
    }

    toString() {
        if (this.selectedColumns.length === 0) return 'SELECT *';
        return `SELECT ${this.selectedColumns.join(', ')}`;
    }
}

export class FromBlock extends SqlBlock {
    constructor() {
        super('FROM', BlockType.FROM);
        this.selectedTable = null;
    }

    toString() {
        if (!this.selectedTable) return 'FROM';
        return `FROM ${this.selectedTable}`;
    }
}

export class WhereBlock extends SqlBlock {
    constructor() {
        super('WHERE', BlockType.WHERE);
        this.selectedCondition = null;
    }

    toString() {
        if (!this.selectedCondition) return 'WHERE';
        return `WHERE ${this.selectedCondition}`;
    }
}

export class OrderByBlock extends SqlBlock {
    constructor() {
        super('ORDER BY', BlockType.ORDER_BY);
        this.selectedColumn = null;
        this.isAsc = true; // true = ASC, false = DESC
    }

    toString() {
        if (!this.selectedColumn) return 'ORDER BY ...';
        return `ORDER BY ${this.selectedColumn} ${this.isAsc ? 'ASC' : 'DESC'}`;
    }
}

export class LimitBlock extends SqlBlock {
    constructor() {
        super('LIMIT', BlockType.LIMIT);
        this.limitValue = 10;
    }

    toString() {
        return `LIMIT ${this.limitValue}`;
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
        default: return new SqlBlock('UNKNOWN', 'UNKNOWN');
    }
}