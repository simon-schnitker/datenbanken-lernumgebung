export class Column {
    constructor(name, type) {
        this.name = name;
        this.type = type; // varchar, text, integer, timestamp
    }
}

export const schema = {
    Nutzer: [
        new Column('id', 'integer'),
        new Column('nutzername', 'varchar'),
        new Column('name', 'varchar'),
        new Column('passwort', 'varchar'),
        new Column('registriert_am', 'timestamp'),
        new Column('bio', 'text')
    ],
    Beiträge: [
        new Column('id', 'integer'),
        new Column('nutzer_id', 'integer'),
        new Column('inhalt', 'text'),
        new Column('erstellt_am', 'timestamp')
    ],
    Kommentare: [
        new Column('id', 'integer'),
        new Column('nutzer_id', 'integer'),
        new Column('beitrag_id', 'integer'),
        new Column('erstellt_am', 'timestamp'),
        new Column('inhalt', 'text')
    ],
    Likes: [
        new Column('nutzer_id', 'integer'),
        new Column('beitrag_id', 'integer')
    ],
    Follower: [
        new Column('folger_id', 'integer'),
        new Column('gefolgter_id', 'integer')
    ]
};