/*
  DEINE VORGABEN FÜR DIE EINKAUFSLISTE

  Diese Werte gelten auf jedem Gerät. Was du in der App unter
  "Einstellungen" änderst, hat auf dem jeweiligen Gerät Vorrang.

  Ändere nur, was rechts vom Doppelpunkt steht.
  Anführungszeichen und Kommas stehen lassen.
*/
window.VORGABEN = {
  // Überschrift in der App und auf dem Ausdruck
  name: "Einkaufsliste",

  // Dein Name für die Begrüßung beim Start ("Hallo ...")
  benutzer: "",

  // Farbe: Grün #1c6a4e, Blau #1f56a8, Rot #a8322a, Orange #b85a0a, Violett #6b3fa0
  farbe: "#1c6a4e",

  // "auto" (wie das Gerät), "hell" oder "dunkel"
  darstellung: "dunkel",

  // "normal", "gross" oder "sehr-gross"
  schrift: "normal",

  // Knöpfe zum schnellen Hinzufügen
  favoriten: ["Brot", "Milch", "Eier", "Butter", "Kaffee", "Snacks"],

  // true = abgehakte Artikel rutschen nach unten, false = sie bleiben stehen
  abgehakteNachUnten: true,

  // true = Bildschirm beim Einkaufen anlassen, false = normale Displaysperre
  wachBleiben: false,

  // true = lustige Sprüche im Status anzeigen
  lustigeSprueche: true,

  // Leere Zeilen auf dem Ausdruck zum Dazuschreiben
  leereZeilen: 5
};
