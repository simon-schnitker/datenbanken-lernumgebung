export const schema = {
    Nutzer: ['id', 'nutzername', 'name', 'passwort', 'registriert_am', 'bio', 'ist_admin'],
    Beiträge: ['id', 'nutzer_id', 'inhalt', 'erstellt_am'],
    Kommentare: ['id', 'nutzer_id', 'beitrag_id', 'erstellt_am', 'inhalt'],
    Likes: ['id', 'nutzer_id', 'beitrag_id'],
    Follower: ['id', 'folger_id', 'gefolgter_id']
};